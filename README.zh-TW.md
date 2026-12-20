# YouTube 廣告過濾腳本 · 僅供學習研究用

**語言 / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **聲明**：本專案是一個前端技術的學習範例，**僅供個人學習與研究使用，請於研究完成後自行刪除**。請勿長期使用或用於商業用途。創作者的收入依賴平台廣告分成，如認可內容價值，請透過官方管道（如 Premium）支持創作者。

一個基於 Tampermonkey 的使用者腳本，以 YouTube 網頁為範例，示範資料層、樣式層、行為層三種典型的前端頁面處理技術，並附上對首頁資訊流的最小化處理範例。

## 文件

- [簡體中文 README](README.md) / [English README](README.en.md)
- [變更紀錄](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [貢獻指南與版本 Tag 規則](CONTRIBUTING.md)
- [安全說明](SECURITY.md)

## 技術重點

| 層級 | 技術 | 作用 |
| --- | --- | --- |
| 資料 | `fetch` Hook + `Object.defineProperty` | 清除播放器回應中的廣告位設定欄位 |
| 樣式 | CSS 選擇器注入 | 隱藏純廣告容器 |
| 行為 | MutationObserver + DOM 事件 | 識別貼片廣告並快速結束 |
| 資訊流 | 僅第一格 + `display:none` | 僅隱藏首頁第一張贊助商卡片 |

## 設計思維

### 原則：最小干預

播放器行為層完整運作，但首頁資訊流只檢查第一張卡片，其餘內容不讀取、不修改、不刪除。這個原則來自 v1.x 多輪迭代的經驗。

### 第 1 層 · 資料層

在 `document-start` 階段攔截 `ytInitialPlayerResponse` 的 setter，刪除 `adPlacements` / `adSlots`。在單頁應用程式內切換影片時，則包裝 `window.fetch` 以同樣清理 `/youtubei/v1/player` 的 JSON。

### 第 2 層 · 樣式層

只隱藏本身就是廣告的容器（`#masthead-ad`、`ytd-companion-slot-renderer` 等），**不包含任何針對資訊流影片卡片的選擇器**。

### 第 3 層 · 行為層

以 `ad-showing` / `ad-interrupting` 類別名稱判斷廣告播放，將 `video.currentTime` 跳到廣告結尾（拿不到時長時降為 16 倍速）。出現「跳過廣告」按鈕時自動點擊，並在廣告結束後還原原本的倍速與靜音狀態。

### 第 4 層 · 首頁資訊流

只檢查第一張卡片，當它有「贊助商 / Sponsored」角標或屬於標準廣告元件時，以 `display:none` 隱藏。處理後不再碰同一頁的其他內容。透過 SPA 的 `yt-navigate-finish` 事件重設狀態。

### 經驗教訓（v1.x → v2.0）

1. `remove()` 刪除節點會打亂虛擬列表；改為 `display:none` 後解決。
2. 只清理資料會留下空白的佔位格。
3. 對整條資訊流做激進過濾，誤傷範圍大、維護成本高。
4. 單頁應用程式中，「只處理一次」的邏輯必須在路由切換時重設。

### 設定開關

腳本開頭的 `CONFIG` 物件可獨立啟停各層功能。

```js
const CONFIG = {
  skipVideoAds: true,
  muteWhileSkipping: true,
  closeOverlayAds: true,
  stripAdData: true,
  injectHideCss: true,
  hideFirstFeedAd: true,
};
```

## 使用方式

需要先安裝 [Tampermonkey](https://www.tampermonkey.net/)。

- **方法一（拖曳）**：將 `youtube-ad-filter.user.js` 拖進瀏覽器視窗安裝。
- **方法二（貼上）**：點 Tampermonkey 圖示 → 新增腳本 → 刪除範本 → 貼上全文 → Ctrl+S。
- **方法三（連結）**：開啟 raw 連結，Tampermonkey 會顯示安裝頁面。

安裝後重新載入 YouTube 即生效。主控台日誌前綴為 `[YT广告过滤]`。

## 相容性與限制

- `@match https://www.youtube.com/*`：僅在 YouTube 網域執行；`@grant none`：不要求額外權限。
- 選擇器會隨 YouTube 更新而變化；失效時請先檢查主控台日誌。
- 本專案為學習範例，不保證長期可用。

## 版本與 Tag

目前版本：`v2.0.1`（與腳本 `@version` 一致）。v2.0.1 修正了過度屏蔽的問題。版本 tag 採用 `vMAJOR.MINOR.PATCH`（SemVer），預發布使用 `vX.Y.Z-rc.N`。詳見 [CONTRIBUTING.md](CONTRIBUTING.md)。

### v2.0.1 修正內容

1. 角標判定由子字串比對改為精確比對，避免 `Promo Clip` 等一般影片被誤隱藏。
2. 只有在出現廣告 UI 時才快轉，避免正片被跳到結尾。
3. 縮小 CSS 隱藏範圍，不再隱藏公告與聲明橫幅。

## 授權

[MIT License](LICENSE) © 2026 blackjaxx。
