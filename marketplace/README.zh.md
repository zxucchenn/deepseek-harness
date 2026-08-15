# dsh 插件市场 —— 注册表

中文 | [English](README.md)

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（dsh）的官方插件目录。桌面端插件市场提供本文件（`marketplace/plugins.json`）；注册表地址为 `https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/master/marketplace/plugins.json`（可用 `DSH_MARKETPLACE_REGISTRY_URL` 覆盖）。

安装插件会在你的机器上**以你的权限执行其代码**。本注册表是目录，不是安全审核：条目经过机器核验（npm 已发布、声明 `dsh.bundle`）但未经人工审计。安装前请检查源码，优先安装 `repository` 可查的插件。

## 插件如何进入目录

种子目录由 `scripts/sync-marketplace.mjs` 从社区列表 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 生成：每个种子条目都经 npm 核验（已发布、最新版本声明 `dsh.bundle.patch`），其 dsh 兼容范围由维护者代填（`>=0.1.0-rc.5`，作者可另行声明）。

添加插件请对本文件发起 pull request：

```json
{
  "name": "<npm package name>",
  "description": "A short description of what the plugin does.",
  "author": "<maintainer handle>",
  "repository": "https://github.com/<owner>/<repo>",
  "license": "MIT",
  "categories": ["tool"],
  "versions": { "1.0.0": ">=0.1.0-rc.5" }
}
```

清单：

- npm 包存在，且其**最新**版本在 `package.json` 中声明 `dsh.bundle.patch`（否则 harness 无法挂载）。
- `name` 是精确的 npm 包名（安装源）。
- `versions` 把插件版本映射到其支持的 dsh semver 范围（Obsidian versions.json 模型）；保留最高已发布版本及其范围，新版本发布时同步更新条目。
- `categories` 取值：`ui`、`theme`、`session`、`memory`、`tool`、`skill`、`workflow`、`notification`、`model-provider`、`dev`、`fun`。
- `repository` 指向项目源码，便于用户在安装前审阅代码。

移除同理：用 PR 删除条目即可。条目不会被静默丢弃——插件可从目录移除，但已安装的 profile 中保持不变。

## 从社区列表同步

`scripts/sync-marketplace.mjs` 重新核验社区列表并把新核验通过的条目并入本文件（现有条目原样保留）：

```sh
node scripts/sync-marketplace.mjs --write
```

带 `--write` 写回文件，不带则预览差异。

## 分类图例

`ui` UI 增强 · `theme` 主题与外观 · `session` 会话与消息 · `memory` 记忆 · `tool` 工具与能力 · `skill` 技能包 · `workflow` 工作流与自动化 · `notification` 通知与集成 · `model-provider` 模型与账号接入 · `dev` 开发与运行时 · `fun` 娱乐
