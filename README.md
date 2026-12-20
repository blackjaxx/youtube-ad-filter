# YouTube 广告过滤脚本 · 仅供学习研究用

[English](README.en.md) · 简体中文

> **声明**：本项目是一个前端技术的学习示例，**仅供个人学习与研究使用，请于研究完成后自行删除**。请勿长期使用或用于商业用途。创作者的收入依赖平台广告分成，如认可内容价值，请通过官方渠道（如 Premium）支持创作者。
>
> This project is a front-end engineering study sample, **for personal learning and research only. Please delete it after studying.**

一个基于 Tampermonkey 的用户脚本，以 YouTube 网页为样本，演示数据层、样式层、行为层三类典型的前端页面处理技术，并附带对首页信息流的最小化示例处理。

## 文档导航

- [English README](README.en.md)
- [变更日志](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [贡献指南与版本 Tag 规则](CONTRIBUTING.md)
- [安全说明](SECURITY.md)

## 技术要点

| 层级 | 技术 | 示例中的作用 |
| --- | --- | --- |
| 数据层 | `fetch` Hook + `Object.defineProperty` | 清理播放器响应中的广告位配置字段 |
| 样式层 | CSS 选择器注入 | 隐藏页面上的纯广告容器 |
| 行为层 | MutationObserver + DOM 事件模拟 | 识别贴片广告并快速结束它 |
| 信息流 | 单格判定 + `display:none` | 仅处理首页第一张赞助商卡片 |

## 设计思路

### 总体原则：最小干预

脚本对页面的改动范围被刻意压到最小：播放器行为层全量工作，首页信息流只检查第一格卡片，其余一切内容不读取、不修改、不删除。这个原则来自 v1.x 多轮迭代的教训（见下文「踩坑记录」）。

### 第 1 层 · 数据层：清理播放器响应中的广告配置

YouTube 播放器初始化时读取全局对象 `ytInitialPlayerResponse`；在站内切换视频时，则通过 `fetch` 请求内部接口 `/youtubei/v1/player`。脚本在 `document-start` 阶段抢先挂钩：

- 用 `Object.defineProperty` 劫持 `ytInitialPlayerResponse` 的 setter，数据写入前删除 `adPlacements` / `adSlots` 两个广告位字段；
- 包装 `window.fetch`，对 player 接口返回的 JSON 做同样清理后重建 `Response` 交还原页面。

广告位配置不存在了，播放器自然不会安排片头/插播广告。

### 第 2 层 · 样式层：只隐藏“纯广告容器”

CSS 仅针对本身就是广告容器的节点（首页顶部横幅 `#masthead-ad`、播放页伴生广告位 `ytd-companion-slot-renderer` 等），**不包含任何针对信息流视频卡片的选择器**——正常推荐内容完全不受影响。

### 第 3 层 · 行为层：贴片广告的快速通道

- 播放器根节点出现 `ad-showing` / `ad-interrupting` 类名时，判定为广告播放中；
- 将 `video.currentTime` 直接跳到广告最后一刻（拿不到时长时退化为 16 倍速播放），使广告立即结束；
- “跳过广告”按钮出现时自动点击；
- 进入广告前记录用户当前的倍速与静音状态，广告结束后恢复。

实现上用 MutationObserver 监听播放器区域变化实时触发，另加一个低频定时器兜底。

### 第 4 层 · 首页信息流：只看第一格

仅当首页信息流的第一张卡片带有「赞助商 / Sponsored」角标或内部是标准广告组件时，对其 `display:none` 隐藏；处理完这一格即设置完成标记，本页内不再触碰任何后续内容。从视频页返回首页时，通过监听 YouTube 单页应用的 `yt-navigate-finish` 事件重置标记。

### 踩坑记录（v1.x → v2.0 的演进过程）

这部分是本项目最有参考价值的经验：

1. **`remove()` 删除节点会打乱虚拟列表。** v1.1 把广告卡片从 DOM 里删掉后，YouTube 首页（虚拟列表按内部计数分批渲染）的后续批次渲染错乱，表现为推荐数量明显变少、滚动加载异常。改为 `display:none` 隐藏后恢复正常——对框架管理的列表，隐藏优于删除。
2. **数据层拦截会留下“空壳”占位。** 从接口响应里剥掉广告条目后，前端仍可能按原有数量渲染出空白的占位格子，形成“空洞”。说明数据层与渲染层并非完全解耦，只清数据不一定干净。
3. **激进的全列表扫描误伤面大。** 要对整条信息流做结构级过滤，必须精确理解站点的私有数据格式，而该格式随版本持续变化——维护成本高、回归风险大（本项目就先后遇到过字符串字段逃过空壳判定、标题叶子节点被误判两层嵌套等问题）。v2.0 因此收敛为最小干预方案。
4. **单页应用需要跨页面状态管理。** 用户脚本常驻所有页面，但“只处理第一条”这类一次性逻辑必须在路由切换时重置，否则返回首页后会失效。

### 配置开关

脚本开头有 `CONFIG` 对象，各层功能均可独立启停：

```js
const CONFIG = {
  skipVideoAds: true,      // 行为层：快速结束贴片广告
  muteWhileSkipping: true, // 广告期间静音，结束后恢复
  closeOverlayAds: true,   // 关闭播放器悬浮图片广告
  stripAdData: true,       // 数据层：清理播放器广告配置
  injectHideCss: true,     // 样式层：隐藏纯广告容器
  hideFirstFeedAd: true,   // 首页：仅隐藏第一条赞助商卡片
};
```

## 使用方法

前提：浏览器已安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展。

**方法一：拖入安装（最简单）**
把 `youtube-ad-filter.user.js` 文件直接拖进浏览器窗口，按提示确认安装。

**方法二：粘贴安装**
点击 Tampermonkey 图标 → 添加新脚本 → 全选删除模板内容 → 粘贴脚本全文 → Ctrl+S 保存。

**方法三：链接安装**
浏览器直接打开本仓库脚本的 raw 链接，Tampermonkey 会自动弹出安装页面。

安装后刷新 YouTube 即生效；控制台中可见 `[YT广告过滤]` 前缀的运行日志。

## 兼容性与限制

- 脚本声明 `@match https://www.youtube.com/*`，仅在 YouTube 域名下运行；`@grant none`，不申请额外浏览器权限。
- 站点选择器与内部接口会随 YouTube 版本变化，失效时请先检查控制台日志，再考虑更新选择器。
- 本项目是学习示例，不保证长期可用；请按顶部声明在研究完成后删除。

## 故障排查

遇到问题请先查看控制台中以 `[YT广告过滤]` 开头的日志，并通过 Issue 模板反馈环境信息（浏览器、Tampermonkey 版本、脚本版本）。

## 目录结构

```
youtube-ad-filter/
├── .editorconfig                 # 编辑器与换行规范
├── .gitattributes                # 行尾与文本属性
├── .gitignore                    # 本地临时文件忽略规则
├── .github/
│   ├── ISSUE_TEMPLATE/           # Issue 表单模板
│   └── PULL_REQUEST_TEMPLATE.md  # PR 模板
├── CHANGELOG.md / CHANGELOG.en.md
├── CONTRIBUTING.md               # 贡献指南与版本 Tag 规则
├── LICENSE                       # MIT
├── README.md / README.en.md
├── SECURITY.md                   # 安全反馈
└── youtube-ad-filter.user.js     # 主脚本（自包含，无外部依赖）
```

> 脚本保留在仓库根目录，确保 raw 安装链接与拖入安装方式继续有效。

## 版本与 Tag

当前版本：`v2.0.0`（与脚本头部 `@version` 一致）。版本 tag 采用 `vMAJOR.MINOR.PATCH`（SemVer），预发布使用 `vX.Y.Z-rc.N`。完整规则见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 贡献

欢迎提交 Issue 与 Pull Request，请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

[MIT License](LICENSE) © 2026 blackjaxx。
