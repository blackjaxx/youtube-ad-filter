# 安全说明 / Security Policy

本文件同时提供中文与英文说明，两部分内容一致。

---

## 中文

### 支持范围

仅最新发布的版本获得修复支持。当前版本：`v2.0.1`。

### 报告问题

- 功能异常、选择器失效等普通问题：使用 [Bug 报告模板](.github/ISSUE_TEMPLATE/bug_report.yml)。
- 涉及安全的问题：通过仓库 **Security → Report a vulnerability** 私有提交，不要在公开 Issue 中披露细节。

### 安全说明

- 脚本声明 `@grant none`，不申请跨域或扩展特权，也不上传任何数据。
- 脚本在 `document-start` 挂钩 `window.fetch` 与 `ytInitialPlayerResponse`，仅在 YouTube 域名内生效；如站点结构变化，可能被覆盖或失效。
- 请只从本仓库获取脚本；若从其他来源获得，请自行核对内容后再安装。

---

## English

### Supported versions

Fixes are provided for the latest released version only. Current version: `v2.0.1`.

### Reporting issues

- Functional bugs or broken selectors: use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml).
- Security-related issues: report privately via **Security → Report a vulnerability** on the repository's Security tab. Do not disclose details in a public Issue.

### Security notes

- The script declares `@grant none`: no cross-origin or privileged extension permissions, and no data upload.
- It hooks `window.fetch` and `ytInitialPlayerResponse` at `document-start`, only on YouTube domains. Changes to the site may cause it to be overridden or stop working.
- Obtain the script only from this repository. If you get it elsewhere, review it before installing.
