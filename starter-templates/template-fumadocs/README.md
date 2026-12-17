<p align="center">
    <img width="300px" src="https://i.imgur.com/jg49HQ8.png" />
</p>



# FumaDocs Template - API, Code Graph, Search 

A feature-rich documentation template built on [Fumadocs](https://fumadocs.vercel.app/) with Next.js 16, offering interactive code analysis, dependency graphs, AI integrations, OpenAPI docs, and full-text search out of the box.

## Quick Start

```bash
npm install
npm run dev        # Start dev server with Turbopack
npm run build      # Production build
```

## Features Overview

### 1. Site Configuration

All site-wide settings are centralized in a single config file:

**`lib/fumadocs/customize-docs.ts`**

```ts
export const docsConfig: DocsConfig = {
  title: "My Docs",
  description: "Project description",
  github: "https://github.com/user/repo",
  githubDocs: "https://github.com/user/repo/tree/master/docs/content/docs",
  favicon: "/favicon.ico",
  apiDocsPath: "./openapi.json",  // Optional: OpenAPI spec path
  topLinks: [
    { text: "Docs", url: "/docs" },
    { text: "GitHub", url: "https://github.com/user/repo", external: true },
  ],
};
```

This config drives the nav bar, favicon, GitHub links, and API doc generation automatically.

---

### 2. Interactive Code Dependency Graph

Visualizes your codebase as a Mermaid flowchart with full AST analysis.

**Usage in MDX:**

```mdx
import { DependencyGraph } from '@/components/fumadocs/graph/dependency-graph';

{/* Single directory */}
<DependencyGraph dir="../packages/my-lib" />

{/* Multiple directories merged into one graph */}
<DependencyGraph
  dir={["../packages/core", "../packages/utils"]}
  ignore={["bun.lock", "test"]}
  ignoreFile="../.treeignore"
  showLegend={true}
  showNpmImports={false}
  showTypes={false}
  showPrivateFunctions={false}
  showExportedFunctions={false}
/>
```

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `dir` | `string \| string[]` | required | Directory or directories to analyze |
| `ignore` | `string[]` | `[]` | Glob patterns to exclude |
| `ignoreFile` | `string` | — | Path to `.treeignore` file (gitignore-style) |
| `showLegend` | `boolean` | `true` | Show toggle control buttons |
| `showNpmImports` | `boolean` | `false` | Display external npm dependency nodes |
| `showTypes` | `boolean` | `false` | Display type definition nodes |
| `showPrivateFunctions` | `boolean` | `false` | Display internal function nodes |
| `showExportedFunctions` | `boolean` | `false` | Display exported function nodes |
| `instructions` | `React.ReactNode` | Built-in help | Custom help panel content |

**Graph features:**
- Color-coded nodes: entry points (green), core modules (blue), types (purple), utils (gray), npm deps (orange)
- Pan & zoom with drag and Ctrl+scroll
- Click nodes to scroll to the file tree entry
- Hover tooltips with JSDoc, exports, and signatures
- Real-time search filtering with highlight
- Toggle buttons for npm/types/private/exported visibility
- **Remote repository analysis**: paste a GitHub URL or ZIP to analyze any repo

---

### 3. Interactive File Tree

A searchable, filterable table showing your codebase structure with full code analysis metadata.

**Usage in MDX:**

```mdx
import { FileTreeView } from '@/components/fumadocs/file-tree/filetree-view';

<FileTreeView
  dir="../packages"
  ghBase="https://github.com/user/repo/tree/master/packages"
  descriptions={{
    "my-lib": "Core library",
    "my-lib/index.ts": "Main entry point",
  }}
  ignore={["bun.lock"]}
  inferDescriptions={true}
  defaultImportFilter="all"
  defaultInternalFilter="all"
  defaultExportFilter="functions"
  defaultCollapseDepth={4}
/>
```

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `dir` | `string` | required | Directory to scan |
| `ghBase` | `string` | required | GitHub base URL for file links |
| `descriptions` | `Record<string, string>` | `{}` | File/folder descriptions by relative path |
| `ignore` | `string[]` | `[]` | Patterns to exclude |
| `ignoreFile` | `string` | — | Path to `.treeignore` file |
| `inferDescriptions` | `boolean` | `true` | Auto-extract descriptions from JSDoc comments |
| `defaultImportFilter` | `"all" \| "local" \| "npm"` | `"all"` | Initial import filter |
| `defaultInternalFilter` | `"all" \| "declared-types" \| "exported-types" \| "functions" \| "classes"` | `"all"` | Initial types/internal filter |
| `defaultExportFilter` | `"all" \| "functions" \| "classes" \| "constants"` | `"all"` | Initial export filter |
| `defaultCollapseDepth` | `number` | — | Initial tree collapse depth |

**File tree features:**
- Fuzzy search (Fuse.js) across file names, imports, exports, JSDoc, signatures
- 3-column filter dropdowns (imports, types/internal, exports)
- Sort by import/type/export count
- Collapse depth slider
- Rich badge tooltips with Markdown-parsed descriptions, signatures, and properties
- Clickable badges linking to GitHub or npm
- Package.json detection with dependency listing

---

### 4. AST Code Analysis Engine

The core analysis engine (`lib/fumadocs/generate-filetree.ts`) parses TypeScript/JavaScript files and extracts:

- **Local imports** with symbol tracking (types vs values)
- **npm imports** (filtered against Node.js built-ins)
- **Exports**: functions, classes, constants, types with signatures
- **Internal functions and classes** with JSDoc
- **Type aliases and interfaces** with property details
- **Line numbers** for GitHub deep links

Supports `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs` files using `@typescript-eslint/typescript-estree`.

**Programmatic usage:**

```ts
import { generateFileTree, parseIgnoreFile } from "@/lib/fumadocs/generate-filetree";

const tree = generateFileTree("/path/to/src", {}, new Set(["test"]), true);
```

---

### 5. AI Integration Components

Both come from the [`ask-ai-button`](https://www.npmjs.com/package/ask-ai-button) package
([source](https://github.com/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ai/ask-ai-button)).

#### Copy Page Button

Fetches and copies the page's raw MDX to the clipboard for pasting into an LLM.

```mdx
import { CopyPageButton } from 'ask-ai-button';

<CopyPageButton markdownUrl="/docs/getting-started.mdx" />
```

#### Ask AI Button

A dropdown with a message box: type a question, choose whether to send a link to the page or paste its text, then pick Claude, ChatGPT, Gemini, Perplexity, Grok, Copilot and more — a new tab opens with the prompt pre-filled. It can also copy the prompt. Use `variant="fab"` for a floating button instead, or `AskAIPanel` with `inline` to embed the panel in a page.

```mdx
import { AskAIButton } from 'ask-ai-button';

<AskAIButton
  markdownUrl="/docs/getting-started.mdx"
  title="Getting started"
  githubUrl="https://github.com/user/repo/tree/master/docs/content/docs/getting-started.mdx"
/>
```

##### Suggested questions

The Ask AI dropdown shows four follow-up questions generated from the page, with a **Suggest** button to regenerate them. Clicking one fills the message box; sending honors the *Link to page* / *Include page text* toggle.

- `components/ask-ai/page-ask-ai-button.tsx` wires `AskAIButton` to the loader (a client component, because the loader is a function).
- `app/docs/api/ask-ai/suggestions/route.ts` takes `{ title, content }` and returns `{ questions, source }`. It calls any OpenAI-compatible chat API when `AI_API_KEY` is set (`AI_BASE_URL` and `AI_MODEL` are optional); otherwise it answers with questions built from the page's headings (`source: "headings"`).
- `lib/ask-ai/suggestions.ts` holds the editable `SUGGESTED_QUESTIONS_PROMPT`, the reply parser and the heading fallback.

Questions are cached per page in the browser, so reopening the dropdown does not call the model again.

Both components are included automatically on every docs page via the page template.

---

### 6. LLM-Friendly Routes

Built-in API routes serve documentation content optimized for LLM and search consumption. All of them live under `app/docs/` alongside the doc pages themselves, so the whole `/docs` section — pages, search, and LLM routes — is self-contained and portable as a single folder.

| Route | Source file | Description |
|-------|-------------|-------------|
| `/docs/llms-full.txt` | `app/docs/llms-full.txt/route.ts` | All documentation pages concatenated as plain text |
| `/docs/<path>.mdx` | `app/docs/llms.mdx/docs/[[...slug]]/route.ts` | Individual page as raw Markdown (via URL rewrite) |
| `/docs/api/docs-search` | `app/docs/api/docs-search/route.ts` | Static Orama search index, consumed by the search dialog |

The `.mdx` route is reached through a rewrite in `next.config.ts` (`/docs/:path*.mdx` → `/docs/llms.mdx/docs/:path*`) rather than being requested directly. All three are cached indefinitely (`revalidate = false`).

---

### 7. OpenAPI Documentation

Generate interactive API docs from an OpenAPI/Swagger spec.

**Setup:**

1. Set `apiDocsPath` in `customize-docs.ts`
2. Run generation:

```bash
npm run build:api              # Uses path from config
# or
npm run build:api ./api.json   # Explicit path
```

3. Use in MDX:

```mdx
<APIPage />
```

Generated files go to `content/docs/(api)/`. The generator preserves existing `index.mdx` and `meta.json` files.

---

### 8. Full-Text Search

Powered by [Orama](https://orama.com/) for fast client-side full-text search across all documentation.

- Static search index generated at build time
- Integrated into the fumadocs search dialog
- Keyboard shortcut accessible (Ctrl+K)
- The search bar sits at the top of the docs sidebar, not the navbar
  (`components/fumadocs/layout/sidebar-search.tsx`, wired up in
  `app/docs/layout.tsx`). On mobile the navbar keeps a compact search icon,
  since the sidebar is a drawer there.

---

### 9. Theme System

- Light/dark mode with `next-themes`
- System preference detection
- Persistent theme selection via localStorage
- Sun/Moon toggle button

---

### 10. MDX Components

All standard fumadocs-ui components plus extras are available in MDX files:

| Component | Source | Description |
|-----------|--------|-------------|
| `Tabs`, `Tab` | fumadocs-ui | Tabbed content panels |
| `File`, `Folder`, `Files` | fumadocs-ui | Static file tree display |
| `APIPage` | fumadocs-openapi | OpenAPI endpoint documentation |
| `InlineTOC` | fumadocs-ui | Inline table of contents |
| `DependencyGraph` | Custom | Interactive code dependency graph |
| `FileTreeView` | Custom | Interactive file tree with analysis |
| `TypeTable` | Custom | Property/type documentation tables |

#### Type Table

Display typed property tables with collapsible details:

```mdx
import { TypeTable } from '@/components/fumadocs/file-tree/type-table';

<TypeTable type={{
  name: {
    type: "string",
    description: "The display name",
    required: true,
  },
  options: {
    type: "Options",
    typeDescription: "{ timeout: number; retries: number }",
    default: "{}",
  },
}} />
```

---

### 11. Page Tree Code Titles

A custom loader plugin (`source.tsx`) that automatically wraps page titles ending with `()` or matching `<Component />` in `<code>` tags for proper formatting in the sidebar navigation.

---

### 12. Notebook-Style Layout

Uses `fumadocs-ui/layouts/notebook` for the docs section, providing a clean reading experience with:

- Sidebar navigation with page tree
- Table of contents per page
- Full-width page support via `full: true` frontmatter

### 13. In-Page Editing & Suggested Changes

Every docs page has an **Edit page** button next to *Copy page* and *Ask AI*. It opens a full-screen overlay holding the [react-reason-editor](https://www.npmjs.com/package/react-reason-editor) rich text editor, loaded with the page's Markdown.

- **Lazy-loaded.** The editor is code-split: only the button ships with the page. Its chunk is prefetched on hover or focus and mounted on click.
- **Admins publish directly.** Signed-in admins save straight to the page as an *override* that replaces the MDX body until it is reverted. Use **Admin sign-in** in the overlay header, or go to `/docs-admin`.
- **Everyone else suggests.** Visitors submit their edit with an optional name and note. It joins the moderation queue.
- **Moderation panel: `/docs-admin`.** It shows a line diff of each pending suggestion, which an admin can approve, reject, or edit before approving. It warns when the page changed after a suggestion was made, and lists published overrides with a **Revert to source** button.

Configure it with environment variables (see `.env.example`):

| Variable | Purpose |
|----------|---------|
| `DOC_EDITS_ADMIN_EMAILS` | Comma-separated admin emails |
| `DOC_EDITS_ADMIN_PASSWORD` | Password for the admin sign-in form |
| `DOC_EDITS_SECRET` | 32+ random characters; signs the admin session cookie |
| `DOC_EDITS_DATA_FILE` | Where overrides and suggestions live (default `.data/doc-edits.json`) |

If the three admin variables are missing, nobody can sign in, but visitors can still submit suggestions.

**Things to know**

- Overrides render as **plain Markdown** (`format: 'md'`), not MDX. That keeps an approved anonymous suggestion from running code: no imports, JSX or `{expressions}` run, and raw HTML is dropped. As a result, a page that uses MDX components loses them once it is overridden. Change those pages in `content/docs/` instead.
- The default store is a JSON file, which suits `next start` on one server. On Cloudflare Workers or serverless hosts, implement the `DocEditStore` interface in `lib/doc-edits/store.ts` over your database or KV namespace, and return it from `getDocEditStore()`. Overrides also compile MDX at request time, which Workers do not allow, so pre-render or self-host if you need overrides there.
- `next.config.ts` aliases `@moonshine-ai/moonshine-js` to a stub, and `package.json` overrides `@ricky0123/vad-web`. Both work around a broken upstream publish of the editor's voice-dictation dependency. Dictation is unavailable in the docs editor.

---

## Project Structure

```
docs/
├── app/
│   ├── (home)/            # Home page layout
│   ├── docs/              # Self-contained /docs section — copy this whole folder to reuse it
│   │   ├── [[...slug]]/page.tsx        # Doc page renderer
│   │   ├── layout.tsx                  # Notebook layout (sidebar + TOC)
│   │   ├── api/docs-search/route.ts    # Orama search index route
│   │   ├── api/doc-edits/              # Edit-page API: source, submit, session, review, revert
│   │   ├── llms-full.txt/route.ts      # LLM full-text route
│   │   └── llms.mdx/docs/[[...slug]]/route.ts  # LLM per-page MDX route
│   ├── docs-admin/        # Moderation panel for suggested edits
│   ├── actions.ts         # Server actions (remote repo analysis)
│   ├── layout.config.tsx  # Shared layout options
│   └── provider.tsx       # Root provider (search, theme)
├── components/doc-edits/  # Edit page button, lazy editor overlay, admin panel
├── components/fumadocs/
│   ├── ai/                # LLM copy button, Ask AI dropdown
│   ├── api/               # OpenAPI page components
│   ├── file-tree/         # FileTreeView, FileTreeTable, badges, tooltips
│   ├── graph/             # DependencyGraph, Mermaid renderer
│   ├── layout/            # Search dialog, sidebar search bar, theme toggle
│   └── typography/        # Markdown renderer with highlighting
├── content/docs/          # MDX documentation files
├── lib/doc-edits/         # Edit store, admin auth, override rendering
├── lib/fumadocs/
│   ├── customize-docs.ts  # Site configuration
│   ├── generate-filetree.ts    # AST analysis engine
│   ├── generate-api-docs.ts    # OpenAPI doc generator
│   └── source.tsx         # Page loader & plugins
├── mdx-components.tsx     # MDX component registry
├── source.config.ts       # fumadocs-mdx collection config
└── next.config.ts         # Next.js + MDX config, docs `.mdx` rewrite
```

## Importing `/docs` into an Existing Next.js App

The entire documentation section — pages, notebook layout, search, and the LLM-friendly routes (`llms-full.txt`, `<path>.mdx`, search API) — is self-contained under `app/docs/`. To drop it into a bigger app and get it mounted at `/docs`, copy over only what that section needs:

**1. Copy these folders/files into the target app**

| From this template | To |
|---|---|
| `app/docs/` | `app/docs/` |
| `lib/fumadocs/` | `lib/fumadocs/` |
| `components/fumadocs/` | `components/fumadocs/` |
| `content/docs/` | `content/docs/` |
| `mdx-components.tsx` | `mdx-components.tsx` (merge if one exists) |
| `source.config.ts` | `source.config.ts` (merge if one exists) |
| `app/layout.config.tsx` | wherever you keep shared nav config; referenced by `app/docs/layout.tsx` |
| `app/provider.tsx` | merge its `RootProvider` (with `search.SearchDialog`) into your root layout/provider |

`app/(home)/` and `app/actions.ts` are specific to this template's landing page — skip them.

**2. Install dependencies**

```bash
npm install fumadocs-core fumadocs-ui fumadocs-mdx fumadocs-openapi \
  @orama/orama fuse.js next-themes lucide-react \
  @radix-ui/react-collapsible @radix-ui/react-dialog @radix-ui/react-tooltip @radix-ui/react-slot \
  class-variance-authority clsx marked mermaid
```

Drop `fumadocs-typescript`, `fumadocs-openapi`, `mermaid`, `fuse.js`, or `jszip` if you don't use the OpenAPI page, dependency graph, or file-tree components.

**3. Wrap `next.config.ts` with the MDX plugin and add the docs rewrite**

```ts
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX({});

const config = {
  // ...your existing config
  async rewrites() {
    return [
      // ...your existing rewrites
      {
        source: '/docs/:path*.mdx',
        destination: '/docs/llms.mdx/docs/:path*',
      },
    ];
  },
};

export default withMDX(config);
```

**4. Add the Fumadocs CSS to your global stylesheet**

```css
@import 'fumadocs-ui/css/shadcn.css';
@import 'fumadocs-ui/css/preset.css';
@import 'fumadocs-openapi/css/preset.css'; /* only if using OpenAPI */
```

Requires Tailwind CSS v4 (`@tailwindcss/postcss` in `postcss.config.mjs`), since Fumadocs' preset styles are Tailwind-based.

**5. Point `docsConfig` at the target app**

Edit `lib/fumadocs/customize-docs.ts` (`title`, `github`, `githubDocs`, `topLinks`, etc.) to match the host app.

**6. Verify the routes**

After merging, `/docs`, `/docs/<page>`, `/docs/<page>.mdx`, `/docs/llms-full.txt`, and `/docs/api/docs-search` should all resolve — run `npm run build` and check the route list in the build output.

## Key Dependencies

| Package | Purpose |
|---------|---------|
| `fumadocs-core` | Core docs framework |
| `fumadocs-ui` | UI components and layouts |
| `fumadocs-mdx` | MDX integration |
| `fumadocs-openapi` | OpenAPI documentation |
| `@orama/orama` | Full-text search engine |
| `fuse.js` | Fuzzy search for file tree |
| `mermaid` | Diagram rendering |
| `marked` | Markdown parsing in tooltips |
| `@typescript-eslint/typescript-estree` | AST parsing for code analysis |
| `next-themes` | Dark/light mode |
| `lucide-react` | Icons |
| `react-reason-editor` | Rich text editor behind *Edit page* (lazy-loaded) |
| `turndown` | Editor HTML → Markdown |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm run build:preview` | Build and preview locally |
| `npm run build:api` | Generate API docs from OpenAPI spec |
| `npm run check` | Type-check and validate MDX |
| `npm run favicon` | Generate favicon variants from source image |
