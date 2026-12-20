# 变更日志

[English](CHANGELOG.en.md) · 简体中文

本文件遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。历史条目依据 Git 提交与 Release 记录整理。

## [2.0.1]

### 修复

- 首页角标判定由子串匹配改为精确匹配 `^(广告|赞助商|sponsored)$` 并 `trim()`，避免 `Promo Clip`、`广告创意教程`、`sponsored content` 等普通视频被误隐藏。
- 行为层增加广告 UI 校验：仅在 `ad-showing` 且存在广告专属 UI 或跳过按钮时才快进，避免正片缓冲/转场时被跳到结尾。
- 收窄 CSS 隐藏范围：移除公告与声明横幅选择器，仅保留纯广告容器。
- 修正脚本头部 `@version` 与启动日志为 `2.0.1`。

### 新增

- 多语言 README：日语、韩语、西班牙语、法语、德语、俄语、繁体中文。

### 验证

- 8 组角标判定样本（5 普通 + 3 广告）误屏蔽由 3 降为 0，漏判 0；`node --check` 通过。

## [Unreleased]

### 新增

- 中英文双语 README（`README.md` / `README.en.md`）与本变更日志的双语版本。
- `CONTRIBUTING.md`：贡献流程与版本 Tag 命名规则。
- `SECURITY.md`、Issue 表单模板、PR 模板。
- `.editorconfig`、`.gitattributes`、`.gitignore` 等基础配置。

### 变更

- 统一文档命名与目录结构；主脚本保留在仓库根目录，raw 安装链接不变。
- README 补充“兼容性与限制”“故障排查”章节，并明确学习研究用途声明。

### 修复

- 无脚本行为变更（脚本内容保持原样）。

## [2.0.0] - 2026-08-24

### 新增

- 首次公开发布：自包含 Tampermonkey 用户脚本，包含数据层、样式层、行为层与首页信息流的最小干预实现。
- README 使用说明与 MIT LICENSE。

### 说明

- 仓库中 v1.x 仅存在于 README 的“踩坑记录”，未打 tag，也无独立发布记录。

## 更早记录

- 无 tag 记录。
