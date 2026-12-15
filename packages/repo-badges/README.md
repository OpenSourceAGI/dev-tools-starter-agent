# repo-badges

JSON-config README badge rows with **preset inference** (Claude, Next.js, shadcn, …), custom presets, and repo-aware shields.io / GitHub badges.

## Quick start (any git repo)

```bash
# from your repo root
npm i -D repo-badges
# or one-shot:
npx repo-badges badges.config.json badges.html
```

1. Create `badges.config.json` (see below).
2. Run `npx repo-badges` → writes `badges.html`.
3. Paste the HTML into your `README.md` (GitHub centers it via `<p align="center">`).

Optional markers so you can re-run safely:

```html
<!-- repo-badges:start -->
…paste output here…
<!-- repo-badges:end -->
```

## Config

```json
{
  "repo": "owner/repo@main",
  "presets": {
    "mytool": { "label": "My Tool", "color": "blue", "logo": "javascript" }
  },
  "items": [
    { "app": "https://example.com" },
    "claude",
    "nextjs",
    "br",
    { "workflow": "ci.yml" },
    "stars",
    "codecov",
    { "discord": "SERVER_ID", "href": "https://discord.gg/invite" }
  ]
}
```

`repo` is `owner/name` plus optional `@branch` (default `main`). It drives workflow, stars, contributors, Codecov, DeepWiki, deploy, etc.

### How inference works

| Item | Result |
| --- | --- |
| `"claude"` / `"nextjs"` | Built-in preset → shields.io chip |
| `{ "docs": "https://…" }` | Preset with that string as `href` |
| `{ "claude": true, "label": "…", "color": "…" }` | Preset + field overrides |
| `"MyCoolTool"` (unknown) | Label = name, `logo` = normalized slug (may need override if Simple Icons lacks it) |
| `"presets": { … }` | Custom presets merged in (keys normalized) |
| `"!name"` or `{ "off": true }` | Skip |
| `"br"` | `<br />` row break |

Name matching strips case and punctuation (`Next.js` → `nextjs`, `shadcn/ui` → `shadcnui`).

## Library API

```js
import { generate, createResolver, listPresetNames } from "repo-badges";

const { html } = generate(JSON.parse(configJson));
const { resolve, render } = createResolver({ repo: "acme/app@main" });
```

## Catalog

- CLI: `npx repo-badges --catalog`
- Full list of presets, types, and common GitHub/shields patterns: [docs/CATALOG.md](./docs/CATALOG.md)
- Sample (debate-ai.com): [examples/badges.config.json](./examples/badges.config.json)

```bash
npm run example -w repo-badges
```

## Related

This package is the JSON-config / preset-inference generator. For the four-row org template used by `setup-git-repo` / `template-git-repo`, see those packages and the `repo-badges` / `git-badges` skills.
