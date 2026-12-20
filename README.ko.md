# YouTube 광고 필터 · 학습 연구용 샘플

**언어 / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **주의**: 이 프로젝트는 프런트엔드 기술 학습 샘플입니다.**개인 학습 및 연구 목적으로만 사용하고, 연구 후에는 직접 삭제하세요.** 장기 사용이나 상업적 사용은 삼가세요. 크리에이터의 수입은 플랫폼 광고 수익에 의존합니다. 콘텐츠를 가치 있게 여긴다면 Premium 같은 공식 경로로 지원해 주세요.

Tampermonkey 유저 스크립트로, YouTube 웹페이지를 예시로 데이터 계층·스타일 계층·동작 계층 세 가지 프런트엔드 처리 기술과 홈 피드에 대한 최소한의 처리 예를 보여줍니다.

## 문서

- [中文 README](README.md) / [English README](README.en.md)
- [변경 로그](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [기여 가이드와 태그 규칙](CONTRIBUTING.md)
- [보안 정책](SECURITY.md)

## 기술 요점

| 계층 | 기술 | 역할 |
| --- | --- | --- |
| 데이터 | `fetch` 훅 + `Object.defineProperty` | 플레이어 응답에서 광고 슬롯 필드 제거 |
| 스타일 | CSS 셀렉터 주입 | 순수 광고 컨테이너 숨김 |
| 동작 | MutationObserver + DOM 이벤트 | 프롤로그 광고 감지 및 빠른 종료 |
| 피드 | 첫 카드만 판단 + `display:none` | 홈 첫 스폰서 카드만 숨김 |

## 설계 사고

### 원칙: 최소 개입

플레이어 동작 계층은 전체가 작동하지만, 홈 피드는 첫 카드만 확인하고 나머지 콘텐츠는 읽거나 수정하거나 삭제하지 않습니다. 이 원칙은 v1.x 반복 과정의 교훈에서 비롯되었습니다.

### 레이어 1 · 데이터 계층

`document-start`에서 `ytInitialPlayerResponse` setter를 훅해 `adPlacements` / `adSlots`를 삭제합니다. SPA 내 동영상 전환 시에는 `window.fetch`를 감싸 `/youtubei/v1/player`의 JSON도 정리합니다.

### 레이어 2 · 스타일 계층

광고 컨테이너 자체(`#masthead-ad`, `ytd-companion-slot-renderer` 등)만 숨깁니다. 피드 동영상 카드를 대상으로 하는 셀렉터는 **포함되지 않습니다**.

### 레이어 3 · 동작 계층

`ad-showing` / `ad-interrupting` 클래스로 광고 재생을 감지하고 `video.currentTime`을 광고 끝으로 이동(불가 시 16배속)합니다. 스킵 버튼이 있으면 클릭하고, 광고 전 배속과 음소거 상태를 기록 후 복원합니다.

### 레이어 4 · 홈 피드

첫 카드만 확인하며, 스폰서 배지나 광고 렌더러인 경우에만 `display:none`으로 숨깁니다. 처리 후에는 같은 페이지에서 더 이상 건드리지 않습니다. SPA의 `yt-navigate-finish` 이벤트로 플래그를 초기화합니다.

### 교훈 (v1.x → v2.0)

1. `remove()`로 노드를 삭제하면 가상 리스트가 깨집니다. `display:none`으로 해결했습니다.
2. 데이터 계층 필터만으로는 빈 플레이스홀더가 남을 수 있습니다.
3. 피드 전체에 대한 공격적 필터는 오탐 범위가 넓고 유지보수 비용이 큽니다.
4. SPA에서는 일회성 처리 플래그를 화면 전환 시 초기화해야 합니다.

### 설정 스위치

스크립트 시작 부분의 `CONFIG`로 각 계층을 켜고 끌 수 있습니다.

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

## 사용법

[Tampermonkey](https://www.tampermonkey.net/)가 필요합니다.

- **방법 1 (드래그)**: `youtube-ad-filter.user.js`를 브라우저 창으로 드래그해 설치합니다.
- **방법 2 (붙여넣기)**: Tampermonkey 아이콘 → 새 스크립트 추가 → 템플릿 삭제 → 전체 붙여넣기 → Ctrl+S.
- **방법 3 (링크)**: raw 링크를 열면 Tampermonkey가 설치 화면을 표시합니다.

설치 후 YouTube를 새로고침하면 적용됩니다. 콘솔에 `[YT广告过滤]` 접두사 로그가 표시됩니다.

## 호환성과 제한

- `@match https://www.youtube.com/*`로 YouTube 도메인에서만 실행되며 `@grant none`으로 추가 권한을 요청하지 않습니다.
- 셀렉터는 YouTube 업데이트에 따라 변경됩니다. 작동하지 않으면 먼저 콘솔 로그를 확인하세요.
- 학습용 샘플이며 장기 사용을 보장하지 않습니다.

## 버전과 태그

현재 버전: `v2.0.1`(스크립트 `@version`과 일치). v2.0.1에서 과도한 차단 문제를 수정했습니다. 태그는 `vMAJOR.MINOR.PATCH`(SemVer), 사전 릴리스는 `vX.Y.Z-rc.N`입니다. 자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md).

### v2.0.1 수정 내용

1. 배지 판정을 부분 일치에서 정확 일치로 변경해 `Promo Clip` 등 일반 동영상의 오탐을 해소했습니다.
2. 광고 UI 존재를 확인한 후에만 빨리감기하여 본편이 끝으로 건너뛰는 문제를 방지했습니다.
3. 공지·성명 배너를 숨기지 않도록 CSS 범위를 축소했습니다.

## 라이선스

[MIT License](LICENSE) © 2026 blackjaxx.
