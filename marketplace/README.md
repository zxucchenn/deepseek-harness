# dsh plugin marketplace — registry

English | [中文](README.zh.md)

The official plugin catalog for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)
(dsh). The desktop app's plugin market serves this file
(`marketplace/plugins.json`); the registry URL is
`https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/master/marketplace/plugins.json`
(override with `DSH_MARKETPLACE_REGISTRY_URL`).

Installing a plugin **executes its code** on your machine with your own
permissions. This registry is a catalog, not a security review: entries are
machine-verified (published on npm, `dsh.bundle` declared) but not
human-audited. Check the source before you install, and prefer plugins whose
`repository` you can inspect.

## How plugins get here

The seed catalog was generated from the community list
[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)
by `scripts/sync-marketplace.mjs`: every seed entry was verified against npm
(published, latest version declares `dsh.bundle.patch`), and its dsh
compatibility range was filled in by the maintainer
(`>=0.1.0-rc.5` unless the author declares otherwise).

To add a plugin, open a pull request against this file:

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

Checklist:

- The npm package exists and its **latest** version declares
  `dsh.bundle.patch` in `package.json` (otherwise the harness cannot mount it).
- `name` is the exact npm package name (the install source).
- `versions` maps plugin versions to the dsh semver range they support
  (Obsidian versions.json model); keep the highest published version and its
  range, and update the entry when a new version ships.
- `categories` come from `ui`, `theme`, `session`, `memory`, `tool`, `skill`,
  `workflow`, `notification`, `model-provider`, `dev`, `fun`.
- `repository` points at the project's source so users can review the code
  before installing.

Removals work the same way: a PR deleting the entry. Entries are never
silently dropped — a plugin can be removed from the catalog while remaining
installed in existing profiles.

## Sync from the community list

`scripts/sync-marketplace.mjs` re-verifies the community list and merges new
verified entries into this file (existing entries are kept as-is):

```sh
node scripts/sync-marketplace.mjs --write
```

Run it with `--write` to update the file, without to preview the diff.

## Category legend

`ui` UI enhancements · `theme` themes & appearance · `session` sessions &
messages · `memory` memory · `tool` tools & capabilities · `skill` skills ·
`workflow` workflow & automation · `notification` notifications &
integrations · `model-provider` models & providers · `dev` development &
runtime · `fun` just for fun
