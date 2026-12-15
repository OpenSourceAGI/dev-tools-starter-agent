# Badge catalog

Built-in **presets** (static shields chips), **types** (repo-aware or special), and a curated list of **common GitHub / shields.io possibilities** you can add via custom presets, `shield`, or by extending config.

Logo slugs come from [Simple Icons](https://simpleicons.org). If a slug is missing, the badge still renders — override `logo` / `logoColor` on the item.

---

## Built-in types (repo-aware)

These read `config.repo` (`owner/repo@branch`). Use as a plain string or as an object key with overrides.

| Name | What it shows | Needs |
| --- | --- | --- |
| `img` | Arbitrary image | `{ "img": "https://…", "w"?, "h"?, "href"?, "alt"? }` |
| `shield` | Custom static shields badge | `{ "shield": "label", "msg"?, "color"?, "logo"?, … }` |
| `workflow` | GitHub Actions status | `{ "workflow": "file.yml" }` — filename, not `name:` |
| `discord` | Discord online count | `{ "discord": "SERVER_ID", "href": "invite URL" }` — enable Server Widget |
| `uptime` | Better Stack status badge | `{ "uptime": "monitorId", "href"? }` |
| `contributors` | Contributor count | — |
| `prs` | Open pull requests | — |
| `prs-merged` | Closed / merged PRs (`issues-pr-closed`) | — |
| `issues` | Open issues | — |
| `stars` | Stars (social style) | — |
| `forks` | Forks (social style) | — |
| `license` | Detected license | — |
| `discussions` | Discussions count | Discussions must be enabled |
| `last-commit` | Last commit | — |
| `activity` | Monthly commit activity | — |
| `commits` | Total commits on branch | — |
| `codecov` | Coverage graph | Codecov + upload |
| `npm-version` | npm version | `{ "npm-version": "pkg" }` or `{ "npm-version": true, "package": "pkg" }` |
| `npm-downloads` | npm monthly downloads | `{ "npm-downloads": "pkg" }` |
| `deploy` | Deploy to Cloudflare Workers button | Public repo + wrangler at clone path |
| `deepwiki` | Ask DeepWiki | Visit deepwiki once to index |
| `welcome` | PRs welcome | — |
| `codespaces` | Open in Codespaces | — |

---

## Built-in presets (stack / links)

Use as `"name"` or `{ "name": "https://link" }`.

### Links & social

| Preset | Label | Notes |
| --- | --- | --- |
| `app` / `website` | App / Website | for-the-badge + Chrome logo |
| `docs` | Docs | ReadTheDocs logo |
| `devdocs` | Dev Docs | |
| `api` | API | |
| `github` | GitHub | |
| `reddit` | Reddit | |
| `youtube` | YouTube | |
| `twitter` / `x` | X | |
| `bluesky` | Bluesky | |
| `linkedin` | LinkedIn | |
| `mastodon` | Mastodon | |
| `grab` | grab-url | Links to grab.js.org by default |

### AI / models

`claude`, `anthropic`, `openai`, `chatgpt`, `gemini`, `huggingface`, `ollama`, `langchain`, `cursor`

### Frameworks & languages

`nextjs`, `react`, `reactnative`, `vue`, `nuxt`, `svelte`, `sveltekit`, `angular`, `solid`, `astro`, `remix`, `typescript`, `javascript`, `python`, `nodejs`, `bun`, `deno`, `rust`, `go`, `java`, `kotlin`, `swift`, `csharp`, `php`, `ruby`, `elixir`, `zig`, `flutter`, `electron`, `tauri`

### Tooling

`docker`, `npm`, `pnpm`, `yarn`, `vite`, `webpack`, `esbuild`, `turbo`, `vitest`, `jest`, `playwright`, `cypress`, `eslint`, `prettier`, `biome`, `storybook`

### Data & backend

`postgres` / `postgresql`, `mysql`, `mongodb`, `redis`, `sqlite`, `prisma`, `drizzle`, `graphql`, `trpc`, `express`, `fastify`, `hono`, `supabase`, `firebase`, `stripe`

### Auth & UI

`betterauth`, `clerk`, `auth0`, `tailwind`, `shadcn`, `radix`, `mui`, `chakra`, `redux`, `zustand`, `figma`

### Cloud & deploy

`vercel`, `cloudflare`, `cloudflareworkers`, `netlify`, `aws`, `gcp`, `azure`, `railway`, `render`, `flyio`

List at runtime: `npx repo-badges --catalog`.

---

## Common GitHub / shields.io possibilities (not all built-in)

Use `{ "shield": "Label", "msg": "…", "color": "…", "logo": "…" }` or a custom `presets` entry. Dynamic endpoints usually need `owner/repo` or a package name in the URL.

### Identity / try it

| Idea | Typical URL pattern |
| --- | --- |
| DOI (Zenodo) | `https://zenodo.org/badge/DOI/10.5281/zenodo.….svg` via `img` |
| Live site / docs / API / YouTube | presets above |
| DeepWiki | type `deepwiki` |
| UptimeRobot ratio | `img.shields.io/uptimerobot/ratio/7/MONITOR_KEY` |
| Better Stack | type `uptime` |
| Cloudflare deploy button | type `deploy` |
| StackBlitz / CodeSandbox | static `shield` + link |
| Codespaces | type `codespaces` |

### Quality / usage

| Idea | Typical URL pattern |
| --- | --- |
| Stars / forks / watchers | `img.shields.io/github/stars/OWNER/REPO` (type `stars` / `forks`) |
| npm version / downloads / total | `img.shields.io/npm/v/PKG`, `npm/dm/PKG`, `npm/dt/PKG` |
| Bundle / install size | `packagephobia` / `bundlejs` shields |
| Types included | `img.shields.io/npm/types/PKG` |
| Codecov / Coveralls | type `codecov` or Coveralls shields |
| CI workflow | type `workflow` |
| Release / tag | `img.shields.io/github/v/release/OWNER/REPO` |
| Manifest version | `img.shields.io/github/package-json/v/OWNER/REPO` |

### Community / activity

| Idea | Typical URL pattern |
| --- | --- |
| Contributors | type `contributors` |
| Open / closed issues | type `issues` or `github/issues-closed` |
| Open / closed PRs | type `prs` / `prs-merged` |
| Discussions | type `discussions` |
| Commit activity / last commit | type `activity` / `last-commit` / `commits` |
| Discord / Twitch / social | type `discord` or social presets |
| License | type `license` |
| PRs welcome | type `welcome` |

### Stack chips

Any Simple Icons slug works as a guessed preset (`"bun"`) or:

```json
{ "shield": "Bun", "color": "black", "logo": "bun" }
```

Popular extras people often add: `graphql`, `kubernetes`, `terraform`, `ansible`, `prometheus`, `grafana`, `opentelemetry`, `sentry`, `datadog`, `posthog`, `meilisearch`, `elasticsearch`, `kafka`, `rabbitmq`, `nginx`, `caddy`, `linux`, `apple`, `android`, `windows`.

---

## Custom presets

```json
{
  "repo": "acme/app@main",
  "presets": {
    "acme": {
      "label": "Acme",
      "color": "0ea5e9",
      "logo": "typescript",
      "style": "for-the-badge",
      "h": "20px"
    }
  },
  "items": ["acme", { "acme": "https://acme.example" }]
}
```

---

## shields.io grammar (short)

`https://img.shields.io/badge/<label>-<color>?logo=<slug>&style=flat|flat-square|for-the-badge`

- Literal `-` in a label must be `--` (this package’s `seg()` / `shield()` does that).
- Spaces → `_` in the path.
- Dynamic: `/github/…`, `/npm/…`, `/discord/…`, etc.

Verify a badge by opening its `src` URL directly (bypasses GitHub’s camo cache).
