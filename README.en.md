# YouTube Ad Filter · Study Sample Only

**Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **Disclaimer**: This project is a front-end engineering study sample, **for personal learning and research only. Please delete it after studying.** Do not use it long-term or for commercial purposes. Creators rely on platform ad revenue; if you value their work, please support them through official channels such as Premium.

A Tampermonkey userscript that uses YouTube's web UI as a sample to demonstrate three typical front-end page-processing techniques — data layer, style layer, and behavior layer — plus a minimal example for the home feed.

## Documentation

- [中文使用说明](README.md)
- [Changelog](CHANGELOG.en.md) / [变更日志（中文）](CHANGELOG.md)
- [Contributing guide and version tag rules](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## Techniques

| Layer | Technique | Role in this sample |
| --- | --- | --- |
| Data | `fetch` hook + `Object.defineProperty` | Strip ad placement fields from player responses |
| Style | CSS selector injection | Hide pure ad containers |
| Behavior | MutationObserver + DOM event simulation | Detect and fast-forward pre-roll ads |
| Feed | Single-cell check + `display:none` | Hide only the first sponsored card on the home feed |

## Design

### Guiding principle: minimal intervention

The script deliberately keeps its footprint small: the player behavior layer works fully, while the home feed only inspects the first card. Nothing else is read, modified, or removed. This principle came out of the v1.x iterations (see "Lessons learned" below).

### Layer 1 · Data: strip ad configuration from player responses

The YouTube player reads the global `ytInitialPlayerResponse` on init, and uses `/youtubei/v1/player` via `fetch` when switching videos. The script hooks both at `document-start`:

- `Object.defineProperty` intercepts the `ytInitialPlayerResponse` setter and deletes `adPlacements` / `adSlots` before the data is stored;
- `window.fetch` is wrapped to clean the player JSON and rebuild a `Response` for the page.

With ad placements gone, the player has nothing to schedule.

### Layer 2 · Style: hide only pure ad containers

The CSS targets only nodes that are ad containers themselves (the `#masthead-ad` top banner, the `ytd-companion-slot-renderer` companion slot, etc.). **No selector targets feed video cards**, so normal recommendations are untouched.

### Layer 3 · Behavior: fast lane for pre-roll ads

- When the player root has `ad-showing` / `ad-interrupting`, an ad is playing;
- `video.currentTime` jumps to the last moment of the ad (falls back to 16× playback if duration is unavailable);
- The "Skip ad" button is clicked when present;
- Playback rate and mute state are recorded before the ad and restored afterwards.

A MutationObserver triggers updates in real time, with a low-frequency timer as a fallback.

### Layer 4 · Home feed: only the first cell

Only the first feed card is checked, and only if it carries a "Sponsored / 赞助商" badge or contains a standard ad renderer. It is hidden with `display:none`; a completion flag then prevents any further changes on that page. The flag is reset on the SPA's `yt-navigate-finish` event when returning to the home page.

### Lessons learned (v1.x → v2.0)

This is the most valuable part of the project:

1. **`remove()` broke the virtual list.** In v1.1, deleting ad cards from the DOM corrupted later batch rendering on YouTube's virtualized home grid — fewer recommendations and broken scroll loading. Switching to `display:none` fixed it. For framework-managed lists, hiding beats deleting.
2. **Data-level filtering left empty shells.** Removing ad entries from the API response still produced blank placeholder cells, so the data and rendering layers are not fully decoupled.
3. **Aggressive full-list filtering has a wide blast radius.** Structural filtering of the entire feed requires precise knowledge of private data formats that keep changing. v2.0 therefore converged on minimal intervention.
4. **SPAs need cross-page state management.** A one-shot rule like "only the first item" must be reset on route changes, or it stops working after returning to the home page.

### Configuration switches

The `CONFIG` object at the top of the script toggles each layer independently:

```js
const CONFIG = {
  skipVideoAds: true,      // behavior: fast-forward pre-roll ads
  muteWhileSkipping: true, // mute during ads, restore afterwards
  closeOverlayAds: true,   // close overlay image ads
  stripAdData: true,       // data: strip player ad config
  injectHideCss: true,     // style: hide pure ad containers
  hideFirstFeedAd: true,   // home: hide only the first sponsored card
};
```

## Usage

Requires [Tampermonkey](https://www.tampermonkey.net/).

**Method 1: drag to install (easiest)**
Drag `youtube-ad-filter.user.js` into the browser window and confirm the installation prompt.

**Method 2: paste**
Click the Tampermonkey icon → Add a new script → delete the template → paste the whole script → Ctrl+S.

**Method 3: link**
Open the raw script URL in the browser; Tampermonkey will offer an install page.

Refresh YouTube after installation. Runtime logs are prefixed with `[YT广告过滤]` in the console.

## Compatibility and limits

- The script declares `@match https://www.youtube.com/*` and runs only on YouTube; `@grant none` means no extra browser permissions.
- Site selectors and internal endpoints change with YouTube releases. If it stops working, check console logs first and then update selectors.
- This is a study sample with no long-term availability guarantee; please delete it after studying as stated above.

## Troubleshooting

Check console logs prefixed with `[YT广告过滤]` first, then open an Issue with your browser, Tampermonkey version, and script version.

## Repository layout

```
youtube-ad-filter/
├── .editorconfig                 # Editor and newline conventions
├── .gitattributes                # Line endings and text attributes
├── .gitignore                    # Local temporary file rules
├── .github/
│   ├── ISSUE_TEMPLATE/           # Issue form templates
│   └── PULL_REQUEST_TEMPLATE.md  # Pull request template
├── CHANGELOG.md / CHANGELOG.en.md
├── CONTRIBUTING.md               # Contributing guide and tag rules
├── LICENSE                       # MIT
├── README.md / README.en.md      # Chinese / English
├── README.ja.md / README.ko.md / README.es.md / README.fr.md
├── README.de.md / README.ru.md / README.zh-TW.md
├── SECURITY.md                   # Security reporting
└── youtube-ad-filter.user.js     # Main script (self-contained, no dependencies)
```

> The script stays at the repository root so raw install links and drag-to-install keep working.

## Versioning and tags

Current version: `v2.0.1` (matches `@version` in the script header). This release fixes the over-blocking issue described below. Tags follow `vMAJOR.MINOR.PATCH` (SemVer); pre-releases use `vX.Y.Z-rc.N`. See [CONTRIBUTING.md](CONTRIBUTING.md).

### What changed in v2.0.1

In response to reports that content other than ads was being blocked, three minimal changes were made:

1. **Stricter badge matching on the home feed**: `BADGE_RE` changed from substring matching to exact matching `^(广告|赞助商|sponsored)$`, with `trim()` on the text. Previously, ordinary video badges such as `Promo Clip`, `广告创意教程`, or `sponsored content` were misclassified as ads and hidden. Now only explicit ad badges trigger hiding.
2. **Ad-UI guard in the behavior layer**: Fast-forward now runs only when `ad-showing` is present **and** the player exposes ad-specific UI (`.ytp-ad-player-overlay`, `.ytp-ad-text`, `.ytp-ad-message-container`, `.ytp-ad-progress`, or a skip button). This prevents a main video from being jumped to the end when the `ad-showing` class briefly appears during buffering or transitions.
3. **Narrower CSS hiding scope**: Removed `ytd-banner-promo-renderer`, `ytd-statement-banner-renderer`, and `ytd-mealbar-promo-renderer` so announcements and statement banners are no longer hidden.

Verification: replaying the script's own constants against 8 cases (5 ordinary-video badges + 3 real ads) reduced false positives from 3 to 0 with no false negatives; `node --check` passes.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[MIT License](LICENSE) © 2026 blackjaxx.
