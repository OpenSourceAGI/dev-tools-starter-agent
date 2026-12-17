<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/news-blog"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/news-blog"><img src="https://img.shields.io/npm/dm/news-blog.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/news-blog"><img src="https://img.shields.io/npm/v/news-blog.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/news-blog"><img src="https://img.shields.io/npm/dt/news-blog.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/news-blog"><img src="https://img.shields.io/npm/types/news-blog" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=news-blog"><img src="https://packagephobia.com/badge?p=news-blog" alt="Install size" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ui/news-blog"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /> <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=white" alt="React" /> <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->

# news-blog

Reusable React package for a public blog and an Untitled UI–styled admin panel.

Semantic class/token names (`bg-primary`, `text-primary` / `secondary` / `tertiary` / `quaternary`, `border-secondary`, `brand-solid`, `light-mode` / `dark-mode`, rounded-xl cards with `ring-secondary`) follow Untitled UI *patterns*. This package does **not** include or claim ownership of Untitled UI proprietary assets or SVGs.

## Install

```bash
npm install news-blog
# peer: react, react-dom
```

```tsx
import {
  NewsBlogProvider,
  BlogIndex,
  BlogPostPage,
  AdminApp,
  LocalStorageStorage,
  PasswordAuthAdapter,
} from "news-blog";
import "news-blog/styles.css";
```

## Demo (this repo)

```bash
cd packages/ui/news-blog
bun install   # or npm install
bun run dev   # http://localhost:5174
```

Hash routes in the demo:

| Route | Purpose |
| --- | --- |
| `#/` | Public blog index (search, categories, tags) |
| `#/posts/:slug` | Post detail + related posts |
| `#/admin` | Admin login + posts CRUD |

Demo admin password: **`admin`** (override with `VITE_NEWS_BLOG_ADMIN_PASSWORD` / `NEWS_BLOG_ADMIN_PASSWORD`).

## Wire into your app

```tsx
<NewsBlogProvider
  storage={new LocalStorageStorage()}
  auth={new PasswordAuthAdapter({ password: process.env.NEWS_BLOG_ADMIN_PASSWORD })}
  config={{ siteName: "My Site", adminTitle: "Blog Admin" }}
>
  {/* Public */}
  <BlogIndex getPostHref={(slug) => `/blog/${slug}`} />
  <BlogPostPage slug={slug} getPostHref={(s) => `/blog/${s}`} getIndexHref={() => "/blog"} />

  {/* Admin — mount behind your own route guard if desired */}
  <AdminApp />
</NewsBlogProvider>
```

Suggested routes:

- `/blog` → `BlogIndex`
- `/blog/:slug` → `BlogPostPage`
- `/admin/blog` → `AdminApp`

## Theming (CSS variables)

Import `news-blog/styles.css`. Toggle theme with classes on the provider root (already applied by `NewsBlogProvider`):

- `.light-mode` / `.dark-mode`

Override tokens on `.news-blog`:

```css
.news-blog {
  --nb-bg-brand-solid: #2563eb;
  --nb-bg-brand-solid-hover: #1d4ed8;
  --nb-text-brand-secondary: #1d4ed8;
}
```

Key utilities: `bg-primary`, `bg-brand-solid`, `text-primary`, `text-secondary`, `text-tertiary`, `text-quaternary`, `border-secondary`, `ring-secondary`, `shadow-xs-skeuomorphic`, `rounded-xl`, `display-sm`.

Admin chrome: fixed left sidebar (`nb-sidebar`, ~`w-62`) + sticky header with breadcrumbs.

## Storage adapters

Implement `BlogStorage` or use the built-ins:

| Adapter | Use when |
| --- | --- |
| `MemoryStorage` | Tests / ephemeral demos |
| `LocalStorageStorage` | Browser demos (JSON in `localStorage`) |

```ts
import type { BlogStorage } from "news-blog";
import { MemoryStorage } from "news-blog";

// Example: file/JSON backend — wrap MemoryStorage and hydrate/persist yourself
class FileJsonStorage implements BlogStorage {
  private memory = new MemoryStorage(/* load JSON */);
  // delegate methods… then write JSON after mutations
}
```

Pass your adapter to `NewsBlogProvider` via `storage={…}`.

## Auth adapters

Implement `AuthAdapter` (`getSession`, `login`, `logout`) or use `PasswordAuthAdapter` for demos.

## Publish to npm later

From `packages/ui/news-blog`:

```bash
bun run typecheck
bun run test
bun run build
npm publish --access public
# optional: bunpm / yarn npm publish
```

Ensure `files` includes `dist`, version is bumped, and you are logged into npm (`npm login`). The package name is `news-blog`.

## Scripts

| Script | Description |
| --- | --- |
| `dev` | Vite demo |
| `build` | Library build → `dist/` + `styles.css` |
| `build:demo` | Static demo site |
| `typecheck` | `tsc --noEmit` |
| `test` | Vitest |

## License

MIT
