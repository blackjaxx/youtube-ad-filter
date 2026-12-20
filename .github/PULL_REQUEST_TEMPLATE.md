## 变更类型 / Change type

- [ ] 缺陷修复 / Bug fix (`fix`)
- [ ] 新功能 / New feature (`feat`)
- [ ] 文档 / Documentation (`docs`)
- [ ] 配置或自动化 / Configuration or automation (`chore`)
- [ ] 其他 / Other

## 描述 / Description

<!-- 请用中文或英文说明改了什么、为什么改。Describe what changed and why, in Chinese or English. -->

## 关联 Issue / Related issue

Closes #<!-- 编号 / number -->

## 验证 / Verification

- [ ] 已在浏览器中加载修改后的脚本且无控制台报错 / Loaded the modified script in a browser with no console errors
- [ ] 保持脚本自包含、无外部依赖、`@grant none` / Script remains self-contained, dependency-free, with `@grant none`
- [ ] 脚本仍位于仓库根目录 / Script remains at the repository root
- [ ] 未引入绕过付费、收集用户数据或恶意行为的代码 / No payment bypass, data collection, or malicious behavior added

## 文档同步 / Documentation

- [ ] 已同步更新中英文文档（如适用）/ Updated both language versions where applicable
- [ ] 若修改脚本头部 `@version`，已同步 README 与 CHANGELOG / If `@version` changed, README and CHANGELOG were updated
- [ ] 已在 `CHANGELOG.md` 和 `CHANGELOG.en.md` 的 `[Unreleased]` 中记录 / Added entries to `[Unreleased]` in both changelogs

## 检查清单 / Checklist

- [ ] 提交信息符合 `type(scope): subject` / Commits follow `type(scope): subject`
- [ ] 变更聚焦单一主题 / The PR is focused on one topic
- [ ] 日志中已移除个人信息 / Personal information removed from logs
