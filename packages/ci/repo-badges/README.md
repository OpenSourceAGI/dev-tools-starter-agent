<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/repo-badges"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/repo-badges"><img src="https://img.shields.io/npm/dm/repo-badges.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/repo-badges"><img src="https://img.shields.io/npm/v/repo-badges.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/repo-badges"><img src="https://img.shields.io/npm/dt/repo-badges.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/repo-badges"><img src="https://img.shields.io/npm/types/repo-badges" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=repo-badges"><img src="https://packagephobia.com/badge?p=repo-badges" alt="Install size" /></a>
    <a href="https://app.codecov.io/gh/OpenSourceAGI/dev-tools-starter-agent/flags"><img src="https://img.shields.io/codecov/c/github/OpenSourceAGI/dev-tools-starter-agent?flag=repo-badges&label=repo-badges%20coverage&logo=codecov&logoColor=white" alt="Coverage" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ci/repo-badges"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->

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
