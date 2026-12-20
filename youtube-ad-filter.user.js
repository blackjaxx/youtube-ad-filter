// ==UserScript==
// @name         YouTube 广告过滤助手
// @namespace    https://github.com/blackjaxx
// @version      2.0.1
// @description  自动跳过视频贴片广告、关闭悬浮横幅广告；首页仅隐藏第一条明确的赞助商推广卡片，其余推荐内容一律不碰。各功能可在脚本开头按需开关。
// @author       blackjaxx
// @match        https://www.youtube.com/*
// @run-at       document-start
// @grant        none
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  /* ================== 功能开关（按需改 true/false） ================== */
  const CONFIG = {
    skipVideoAds: true,      // 自动跳过视频贴片广告（快进到结尾 + 点击跳过按钮）
    muteWhileSkipping: true, // 跳过过程中静音，广告结束后恢复原状态
    closeOverlayAds: true,   // 关闭播放器内的悬浮图片/横幅广告
    stripAdData: true,       // 从播放器数据源剔除广告配置（只影响视频播放，不动首页信息流）
    injectHideCss: true,     // 隐藏页首横幅等纯广告容器
    hideFirstFeedAd: true,   // 首页只隐藏第一条“赞助商”推广卡片，其余内容不理睬
  };

  /* ================== 小工具 ================== */
  const log = (...a) => console.log('%c[YT广告过滤]', 'color:#c00;font-weight:bold', ...a);

  function injectCss(css) {
    const style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  /* ========== 第 1 层 · 数据层：从播放器数据源剔除广告配置 ========== */
  function cleanPlayerResponse(pr) {
    if (!pr || typeof pr !== 'object') return pr;
    delete pr.adPlacements;
    delete pr.adSlots;
    return pr;
  }

  if (CONFIG.stripAdData) {
    // 首次加载页面时的播放器数据（document-start 抢在页面脚本之前挂钩）
    try {
      let _pr;
      Object.defineProperty(window, 'ytInitialPlayerResponse', {
        configurable: true,
        get() { return _pr; },
        set(v) { _pr = cleanPlayerResponse(v); },
      });
    } catch (e) { /* 忽略 */ }

    // SPA 切换视频时通过 fetch 拉取的新播放器数据
    const origFetch = window.fetch;
    window.fetch = async function (...args) {
      const resp = await origFetch.apply(this, args);
      try {
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        if (url.includes('/youtubei/v1/player')) {
          const data = await resp.clone().json();
          cleanPlayerResponse(data);
          const headers = new Headers(resp.headers);
          headers.delete('content-length');
          headers.delete('content-encoding');
          return new Response(JSON.stringify(data), {
            status: resp.status,
            statusText: resp.statusText,
            headers,
          });
        }
      } catch (e) { /* 解析失败就返回原始响应 */ }
      return resp;
    };
  }

  /* ========== 第 2 层 · 样式层：隐藏纯广告容器（不碰信息流推荐） ========== */
  if (CONFIG.injectHideCss) {
    injectCss(`
      /* 首页顶部大横幅、播放页右侧广告位 */
      #masthead-ad, #player-ads,

      /* 播放器内部的悬浮/伴生广告元素 */
      ytd-companion-slot-renderer,
      ytd-player-legacy-desktop-watch-ads-renderer

      { display: none !important; }
    `);
  }

  /* ========== 第 3 层 · 行为层：自动跳过 / 关闭广告 ========== */
  const SKIP_SELECTORS = [
    '.ytp-skip-ad-button',
    '.ytp-ad-skip-button',
    '.ytp-ad-skip-button-modern',
    '.ytp-ad-skip-button-slot button',
    '.videoAdUiSkipButton', // 旧版播放器兜底
  ].join(',');

  /* --- 首页第一条“赞助商”卡片：只看信息流第一格，是广告就藏掉，其余一律不碰 ---
     判定依据（满足其一即广告）：
     1. 卡片内是标准广告渲染器
     2. 卡片角标文字含「赞助商/广告/Sponsored/Promo」 */
  const FIRST_CARD_RENDERERS = [
    'ytd-ad-slot-renderer',
    'ytd-in-feed-ad-layout-renderer',
    'ytd-promoted-video-renderer',
    'ytd-promoted-sparkles-web-renderer',
    'ytd-carousel-ad-renderer',
    'ytm-promoted-video-renderer',
  ].join(',');
  // 精确匹配广告角标，避免 "promo"/"广告" 等子串误伤普通视频标题或徽章
  const BADGE_RE = /^(广告|赞助商|sponsored)$/i;

  let firstCardDone = false; // 本页只处理一次，处理完就不再动任何东西

  function hideFirstFeedAd() {
    if (firstCardDone) return;
    // 只取首页信息流的第一格；还没渲染出来就等下一轮，绝不扩大处理范围
    const grid = document.querySelector('ytd-rich-grid-renderer #contents');
    if (!grid || !grid.firstElementChild) return;
    const card = grid.firstElementChild;
    if (card.tagName !== 'YTD-RICH-ITEM-RENDERER') return;

    const isAd =
      card.querySelector(FIRST_CARD_RENDERERS) ||
      [...card.querySelectorAll('.badge-shape-wiz__text, ytd-badge-supported-renderer')]
        .some((b) => BADGE_RE.test((b.textContent || '').trim()));

    if (isAd) {
      // display:none 隐藏（不删节点，不影响虚拟列表），网格自动补位
      card.style.display = 'none';
      log('已隐藏首页第一条赞助商推广');
    }
    firstCardDone = true; // 无论第一条是不是广告，本页不再碰第二条及以后的任何内容
  }

  // 页面切换（首页→视频→首页）时重置，让新首页的第一条重新被检查
  function resetFirstCard() { firstCardDone = false; }


  const OVERLAY_CLOSE_SELECTORS = [
    '.ytp-ad-overlay-close-button',
    '.ytp-ad-overlay-close-container',
  ].join(',');

  // 记录广告开始前的倍速/静音状态，结束后恢复
  let adState = { active: false, prevRate: 1, prevMuted: false };

  function getVideo(player) {
    return player.querySelector('video.html5-main-video') || player.querySelector('video');
  }

  function tick() {
    // 首页只处理第一条赞助商卡片（内部有 firstCardDone 防重入）
    if (CONFIG.hideFirstFeedAd) hideFirstFeedAd();

    const player = document.getElementById('movie_player');
    if (!player) return;

    const adShowing =
      player.classList.contains('ad-showing') ||
      player.classList.contains('ad-interrupting');

    // 只有播放器出现广告专属 UI 时才认定为广告，避免 ad-showing 类在
    // 正片缓冲/转场时短暂出现而误伤正片。
    const hasAdUI =
      player.querySelector('.ytp-ad-player-overlay, .ytp-ad-text, .ytp-ad-message-container, .ytp-ad-progress') ||
      document.querySelector(SKIP_SELECTORS);

    if (adShowing && hasAdUI) {
      const video = getVideo(player);

      if (!adState.active) {
        adState.active = true;
        adState.prevRate = video ? video.playbackRate : 1;
        adState.prevMuted = video ? video.muted : false;
      }

      if (video) {
        // 快进到广告最后一刻，让播放器立即结束这条广告
        if (isFinite(video.duration) && video.duration > 1) {
          try { video.currentTime = video.duration - 0.05; } catch (e) {}
        } else {
          // 拿不到时长时退而求其次：16 倍速硬冲
          try { video.playbackRate = 16; } catch (e) {}
        }
        if (CONFIG.muteWhileSkipping) video.muted = true;
      }

      // 出现"跳过广告"按钮就直接点掉
      document.querySelectorAll(SKIP_SELECTORS).forEach((btn) => btn.click());
    } else if (adState.active) {
      // 广告结束，恢复用户原本的倍速和静音状态
      adState.active = false;
      const video = getVideo(player);
      if (video) {
        try {
          video.playbackRate = adState.prevRate;
          video.muted = adState.prevMuted;
        } catch (e) {}
      }
    }

    // 关闭播放器内右下角的悬浮图片广告
    if (CONFIG.closeOverlayAds) {
      document.querySelectorAll(OVERLAY_CLOSE_SELECTORS).forEach((btn) => btn.click());
    }
  }

  // MutationObserver 实时响应 + 定时器兜底（防止漏网）
  let scheduled = false;
  function scheduleTick() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; tick(); }, 100);
  }

  function start() {
    new MutationObserver(scheduleTick).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    setInterval(tick, 800);
    // YouTube 是单页应用：监听内部页面切换（首页→视频→首页），重置第一条检查状态
    window.addEventListener('yt-navigate-finish', resetFirstCard, true);
    log('已启动 v2.0.1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
