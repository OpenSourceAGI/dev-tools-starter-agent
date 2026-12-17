<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/shadcn-footer"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/shadcn-footer"><img src="https://img.shields.io/npm/dm/shadcn-footer.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/shadcn-footer"><img src="https://img.shields.io/npm/v/shadcn-footer.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/shadcn-footer"><img src="https://img.shields.io/npm/dt/shadcn-footer.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/shadcn-footer"><img src="https://img.shields.io/npm/types/shadcn-footer" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=shadcn-footer"><img src="https://packagephobia.com/badge?p=shadcn-footer" alt="Install size" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ui/shadcn-footer"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /> <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=white" alt="React" /> <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /> <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->

# shadcn-footer

JSON-config driven, [shadcn/ui](https://ui.shadcn.com)-style marketing footers for React and
Tailwind CSS v4. Layouts are inspired by Untitled UI footers (recreated, not copied).

- **20 layout variants.** `large-01` … `large-16` and `small-01` … `small-04`.
- **Two themes.** `default` (neutral) and `brand` (primary-colored surface).
- **JSON config.** Ship `footer.config.json` (+ JSON Schema) and render with
  `<Footer config={…} />`.
- **Shared blocks.** Brand mark, link columns, social icons, newsletter, app badges,
  CTA banner, copyright/legal bar — also exported for custom arrangements.

## Install

```bash
bun add shadcn-footer
# or: npm install shadcn-footer
```

Peer dependencies: `react` and `react-dom` 18 or 19. Styling uses Tailwind v4 utilities
against the standard shadcn tokens (`--background`, `--primary`, `--muted`, …).

If your app already defines those tokens, have Tailwind scan the package:

```css
@import "tailwindcss";
@source "../node_modules/shadcn-footer/src";
```

If it doesn't, import the default tokens instead:

```css
@import "tailwindcss";
@import "shadcn-footer/styles.css";
```

## Usage

```tsx
import { Footer } from "shadcn-footer"
import config from "shadcn-footer/footer.config.json"

export function SiteFooter() {
  return <Footer config={{ ...config, variant: "large-05", theme: "default" }} />
}
```

Override layout or theme without editing the JSON:

```tsx
<Footer config={config} variant="small-04" theme="brand" />
```

Wire a custom link component (Next.js, React Router, …):

```tsx
import Link from "next/link"
import { Footer } from "shadcn-footer"

<Footer
  config={config}
  renderLink={({ href, children, className, external, ...rest }) =>
    external ? (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    ) : (
      <Link href={href} className={className} {...rest}>
        {children}
      </Link>
    )
  }
/>
```

### Config shape

See `footer.config.json` and `footer.config.schema.json` in the package root.

| Field | Purpose |
| --- | --- |
| `variant` | `large-01`…`16` or `small-01`…`04` |
| `theme` | `default` \| `brand` |
| `brand` | Name, href, optional logo + tagline |
| `sections` | Titled link columns |
| `navLinks` | Flat link row for simpler layouts |
| `social` | Icon row (`x`, `linkedin`, `github`, …) |
| `newsletter` | Email capture block |
| `legal` | Copyright + policy links |
| `cta` | Trial / get-started banner |
| `appBadges` | App Store / Play badges |
| `socialProof` | Rating badge + logo chips |

### Variants

| Id | Layout idea |
| --- | --- |
| `large-01` | Mega link columns + social copyright bar |
| `large-02` | Brand aside + columns |
| `large-03` | Columns + app badges |
| `large-04` | Brand/tagline over columns |
| `large-05` | Newsletter + social proof + mega columns |
| `large-06` | Centered newsletter + brand + columns |
| `large-07` | Centered brand, nav row, app badges |
| `large-08` | Brand + nav + compact newsletter |
| `large-09` | CTA banner over mega columns |
| `large-10` | CTA + brand + columns |
| `large-11` | Centered CTA + brand |
| `large-12` | Brand + social, then columns |
| `large-13` | Newsletter sidebar + columns |
| `large-14` | Columns + side CTA card |
| `large-15` | App badges + newsletter + columns |
| `large-16` | Brand hero, columns, newsletter |
| `small-01` | Nav row + copyright |
| `small-02` | Copyright only |
| `small-03` | Centered brand + copyright |
| `small-04` | Brand, nav, social, legal |

## Demo and Storybook

```bash
cd packages/ui/shadcn-footer
bun install
bun run storybook        # http://localhost:6007
bun run test
bun run typecheck
```

`shadcn-footer/demo` exports `FooterDemo`, `exampleFooterConfig`, and `withVariant`.

## License

MIT
