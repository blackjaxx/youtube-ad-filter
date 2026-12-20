# YouTube 広告フィルタ · 学習研究用サンプル

**言語 / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **注意**：本プロジェクトはフロントエンド技術の学習サンプルです。**個人の学習・研究目的にのみ使用し、研究後はご自身で削除してください。** 長期利用や商用利用はしないでください。クリエイターの収入はプラットフォームの広告収益に依存しています。コンテンツを評価される場合は、Premium などの公式渠道でサポートしてください。

Tampermonkey ユーザースクリプトで、YouTube のウェブページを題材に、データ層・スタイル層・動作層という 3 種類のフロントエンド処理技術と、ホームフィードに対する最小限の処理例を示します。

## ドキュメント

- [中文 README](README.md) / [English README](README.en.md)
- [変更履歴](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [コントリビュートガイドとタグ規則](CONTRIBUTING.md)
- [セキュリティ](SECURITY.md)

## 技術の要点

| 層 | 技術 | 役割 |
| --- | --- | --- |
| データ | `fetch` フック + `Object.defineProperty` | プレイヤー応答から広告枠設定フィールドを除去 |
| スタイル | CSS セレクタ注入 | 純粋な広告コンテナを非表示 |
| 動作 | MutationObserver + DOM イベント | プレロール広告を検出し早送り |
| フィード | 先頭セルのみ判定 + `display:none` | ホームの先頭スポンサーカードのみ非表示 |

## 設計思想

### 原則：最小限の干渉

プレイヤーの動作層は完全に動作しますが、ホームフィードは先頭のカードのみを確認し、それ以外のコンテンツは読み取らず、変更せず、削除しません。この原則は v1.x の反復から得られた教訓に基づきます。

### レイヤー 1 · データ層

`document-start` で `ytInitialPlayerResponse` の setter をフックし、`adPlacements` / `adSlots` を削除します。SPA 内の動画切替時は `window.fetch` をラップして `/youtubei/v1/player` の JSON を同じくクリーンアップします。

### レイヤー 2 · スタイル層

広告コンテナ自体（`#masthead-ad`、`ytd-companion-slot-renderer` など）のみを非表示にします。フィードの動画カードを対象とするセレクタは**含まれません**。

### レイヤー 3 · 動作層

`ad-showing` / `ad-interrupting` クラスで広告再生を検出し、`video.currentTime` を広告末尾へ移動（取得できない場合は 16 倍速）します。スキップボタンがあればクリックし、広告前に倍速とミュート状態を記録して終了後に復元します。

### レイヤー 4 · ホームフィード

先頭カードのみを確認し、スポンサー角标または広告レンダラーの場合のみ `display:none` で非表示にします。処理後は同一ページ内でそれ以上触りません。SPA の `yt-navigate-finish` イベントでフラグをリセットします。

### 学んだこと（v1.x → v2.0）

1. `remove()` でノードを削除すると仮想リストが崩れます。`display:none` に変更して解消しました。
2. データ層のフィルタだけでは空のプレースホルダが残ることがあります。
3. フィード全体への強引なフィルタは誤爆範囲が広く、保守コストが高いです。
4. SPA では一度きりの処理を画面遷移時にリセットする必要があります。

### 設定スイッチ

スクリプト先頭の `CONFIG` で各層を個別にオン/オフできます。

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

## 使い方

[Tampermonkey](https://www.tampermonkey.net/) が必要です。

- **方法 1（ドラッグ）**：`youtube-ad-filter.user.js` をブラウザウィンドウにドラッグしてインストール。
- **方法 2（貼り付け）**：Tampermonkey アイコン → 新しいスクリプトを追加 → テンプレートを削除 → 全文を貼り付け → Ctrl+S。
- **方法 3（リンク）**：raw リンクを開くと Tampermonkey がインストール画面を表示します。

インストール後、YouTube をリロードすると有効になります。コンソールに `[YT广告过滤]` のログが表示されます。

## 互換性と制限

- `@match https://www.youtube.com/*` で YouTube ドメインのみ、`@grant none` で追加権限は要求しません。
- セレクタは YouTube の更新で変化します。動作しない場合はまずコンソールログを確認してください。
- 学習サンプルであり、長期利用を保証するものではありません。

## バージョンとタグ

現在のバージョン：`v2.0.1`（スクリプトの `@version` と一致）。v2.0.1 で過剰ブロック問題を修正しました。タグは `vMAJOR.MINOR.PATCH`（SemVer）、プレリリースは `vX.Y.Z-rc.N` です。詳細は [CONTRIBUTING.md](CONTRIBUTING.md)。

### v2.0.1 の修正内容

1. 角标判定を部分一致から完全一致に変更し、`Promo Clip` などの通常動画の誤非表示を解消。
2. 広告 UI の存在を確認してから早送りし、正片が末尾へ飛ぶ問題を防止。
3. 告知・声明バナーを非表示にしないよう CSS 範囲を縮小。

## ライセンス

[MIT License](LICENSE) © 2026 blackjaxx。
