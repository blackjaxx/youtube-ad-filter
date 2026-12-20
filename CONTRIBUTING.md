# 贡献指南 / Contributing Guide

本文件同时提供中文与英文说明，两部分内容一致。

---

## 中文

### 贡献边界

- 本项目是前端技术学习示例，仅供学习与研究；贡献不得引入绕过付费、收集用户数据或恶意行为的代码。
- 请保持脚本自包含、无外部依赖、`@grant none` 的现状，以及仓库根目录的脚本路径（raw 安装链接依赖它）。
- 默认维持“最小干预”原则：不扩大信息流处理范围，不读取或修改与示例无关的内容。

### 开发环境

- 支持 Tampermonkey 的浏览器（Chrome / Edge / Firefox 等）。
- 无需构建工具；直接编辑 `youtube-ad-filter.user.js`。

### 分支与提交规范

- 分支命名：`feat/<简短描述>`、`fix/<简短描述>`、`docs/<简短描述>`、`chore/<简短描述>`。
- 提交信息：`type(scope): subject`，例如 `docs(readme): add English version`。
- 常用 `type`：`feat`、`fix`、`docs`、`chore`、`refactor`。

### 提交前检查

- 在浏览器中通过拖入或粘贴方式加载修改后的脚本，确认无控制台报错。
- 若修改脚本头部 `@version`，必须与计划发布的版本 tag 一致。
- 更新 `CHANGELOG.md` 与 `CHANGELOG.en.md` 的 `[Unreleased]` 段落。
- 若修改文档，同步更新中英文版本（`<name>.md` 与 `<name>.en.md`）。

### 版本与 Tag 命名规则

版本遵循 [Semantic Versioning 2.0.0](https://semver.org/lang/zh-CN/)：

| 类型 | Tag 格式 | 触发条件 | 示例 |
| --- | --- | --- | --- |
| 正式版 | `vMAJOR.MINOR.PATCH` | 常规发布 | `v2.0.0` |
| 预发布 | `vMAJOR.MINOR.PATCH-rc.N` | 候选版本，N 从 1 递增 | `v2.1.0-rc.1` |
| PATCH | `vX.Y.(Z+1)` | 向后兼容的缺陷修复、文档/配置修订 | `v2.0.1` |
| MINOR | `vX.(Y+1).0` | 向后兼容的新功能，重置修订号 | `v2.1.0` |
| MAJOR | `v(X+1).0.0` | 不兼容变更（调用方式或行为破坏） | `v3.0.0` |

规则说明：

- Tag **必须**以小写 `v` 开头，后接三段数字；不得使用 `release-2.0.0`、`v2.0` 等变体。
- 预发布后缀仅使用 `-rc.N`；正式发布时去掉后缀，不重复打同名 tag。
- 不使用 `latest`、`stable` 等浮动 tag。
- Tag 必须是 annotated tag，并包含简短中英文发布说明：

```bash
git tag -a v2.1.0 -m "v2.1.0: <中文摘要> / <English summary>"
git push origin v2.1.0
```

### 发布流程

1. 同步脚本头部 `@version`、双语 README 的“当前版本”与双语 CHANGELOG。
2. 在浏览器中实际加载并验证。
3. 创建 annotated tag 并推送。
4. 在 GitHub 上创建 Release，发布说明保持中英文一致。
5. 发布后发现问题，发布新的 PATCH 版本，不移动已有 tag。

---

## English

### Scope of contributions

- This is a front-end study sample for learning and research. Do not add code that bypasses payments, collects user data, or acts maliciously.
- Keep the script self-contained, dependency-free, `@grant none`, and at the repository root (raw install links depend on it).
- Preserve the "minimal intervention" principle: do not widen feed processing or touch content unrelated to the sample.

### Development environment

- A browser with Tampermonkey (Chrome / Edge / Firefox, etc.).
- No build tooling; edit `youtube-ad-filter.user.js` directly.

### Branch and commit conventions

- Branch names: `feat/<short-description>`, `fix/<short-description>`, `docs/<short-description>`, `chore/<short-description>`.
- Commit messages: `type(scope): subject`, for example `docs(readme): add English version`.
- Common types: `feat`, `fix`, `docs`, `chore`, `refactor`.

### Before you submit

- Load the modified script in a browser (drag or paste) and confirm there are no console errors.
- If you change the `@version` header, it must match the intended release tag.
- Update the `[Unreleased]` section of both changelogs.
- When editing docs, update both language versions (`<name>.md` and `<name>.en.md`).

### Versioning and tag rules

Versions follow [Semantic Versioning 2.0.0](https://semver.org/):

| Type | Tag format | When to use | Example |
| --- | --- | --- | --- |
| Stable | `vMAJOR.MINOR.PATCH` | Regular release | `v2.0.0` |
| Pre-release | `vMAJOR.MINOR.PATCH-rc.N` | Release candidate, N starts at 1 | `v2.1.0-rc.1` |
| PATCH | `vX.Y.(Z+1)` | Backward-compatible fixes, docs/config changes | `v2.0.1` |
| MINOR | `vX.(Y+1).0` | Backward-compatible features; reset patch | `v2.1.0` |
| MAJOR | `v(X+1).0.0` | Breaking changes | `v3.0.0` |

Notes:

- Tags **must** start with a lowercase `v` followed by three numeric parts. Variants such as `release-2.0.0` or `v2.0` are not allowed.
- The only pre-release suffix is `-rc.N`; drop it for the final release and never retag the same name.
- Do not use floating tags such as `latest` or `stable`.
- Tags must be annotated and include a short bilingual release summary:

```bash
git tag -a v2.1.0 -m "v2.1.0: <Chinese summary> / <English summary>"
git push origin v2.1.0
```

### Release process

1. Sync the script's `@version`, the "current version" in both READMEs, and both changelogs.
2. Load and verify the script in a real browser.
3. Create and push the annotated tag.
4. Publish a GitHub Release with bilingual notes.
5. If a post-release issue is found, publish a new PATCH version; never move an existing tag.
