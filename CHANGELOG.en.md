# Changelog

简体中文 · [English](CHANGELOG.en.md)

This file follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and version numbers follow [Semantic Versioning](https://semver.org/). Historical entries are compiled from Git commits and release notes.

## [2.0.1]

### Fixed

- Stricter home-feed badge matching: exact `^(广告|赞助商|sponsored)$` with `trim()` instead of substring matching, so ordinary videos with `Promo Clip`, `广告创意教程`, or `sponsored content` badges are no longer hidden.
- Ad-UI guard in the behavior layer: fast-forward runs only when `ad-showing` is present together with ad-specific UI or a skip button, preventing the main video from being jumped to the end during buffering or transitions.
- Narrower CSS hiding scope: removed announcement and statement banner selectors, keeping only pure ad containers.
- Updated `@version` header and startup log to `2.0.1`.

### Added

- Multilingual READMEs: Japanese, Korean, Spanish, French, German, Russian, and Traditional Chinese.

### Verification

- 8 badge cases (5 ordinary + 3 ads): false positives dropped from 3 to 0, no false negatives; `node --check` passes.

## [Unreleased]

### Added

- Bilingual README (`README.md` / `README.en.md`) and bilingual changelog.
- `CONTRIBUTING.md`: contribution workflow and version tag rules.
- `SECURITY.md`, Issue form templates, and a pull request template.
- `.editorconfig`, `.gitattributes`, `.gitignore`, and other baseline configuration.

### Changed

- Unified document naming and directory layout; the main script stays at the repository root and raw install links remain unchanged.
- Added "Compatibility and limits" and "Troubleshooting" sections to the README, and made the study-only disclaimer explicit.

### Fixed

- No script behavior changes (the script is byte-for-byte unchanged).

## [2.0.0] - 2026-08-24

### Added

- First public release: self-contained Tampermonkey userscript with minimal-intervention data, style, behavior, and home-feed layers.
- README usage guide and MIT LICENSE.

### Notes

- v1.x exists only in the README's "Lessons learned" section; no tags or releases were created for it.

## Earlier history

- No tagged records.
