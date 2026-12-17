<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/shadcn-sidebar"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/shadcn-sidebar"><img src="https://img.shields.io/npm/dm/shadcn-sidebar.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/shadcn-sidebar"><img src="https://img.shields.io/npm/v/shadcn-sidebar.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/shadcn-sidebar"><img src="https://img.shields.io/npm/dt/shadcn-sidebar.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/shadcn-sidebar"><img src="https://img.shields.io/npm/types/shadcn-sidebar" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=shadcn-sidebar"><img src="https://packagephobia.com/badge?p=shadcn-sidebar" alt="Install size" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ui/shadcn-sidebar"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /> <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=white" alt="React" /> <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /> <img src="https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white" alt="shadcn/ui" /> <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->

![img](https://i.imgur.com/tsV6aLJ.png)


# shadcn-sidebar

A data-driven, [shadcn/ui](https://ui.shadcn.com)-style app sidebar for React and
Tailwind CSS v4.

- **Resizable column.** Drag the edge; the width is remembered. Double-click the handle
  to reset it.
- **Three collapse modes.** `offcanvas` slides the column away, with a tab on the left
  edge to bring it back. `icon` shrinks it to a rail of icons. `none` keeps it open.
  The hide button, **Ctrl/Cmd+B** (except inside text fields) and dragging the edge
  all collapse it. The choice is saved, shared across pages and kept in step across tabs.
- **Three variants.** `sidebar`, `floating` and `inset`.
- **App dock.** A macOS-style dock that magnifies toward the cursor and shows badges.
  It sits at the top of the column, becomes a vertical stack in the rail, floats while
  the column is hidden, and turns into a bottom bar on phones.
- **Collapsible nav tree.** Sections work as an accordion, either `single` or `multiple`.
  Rows can nest, show counts (1.5k) and carry badges. The section and folders around the
  active row open on their own. A modifier-click on a section heading opens its page in
  a new tab.
- **Account menu.** Your own rows, a Theme submenu (light, dark or system, plus colour
  themes with hover preview) and Sign out. While the session loads it shows a placeholder;
  when signed out it shows a Sign in button.
- **Mobile drawer.** On phones the same contents open in a left drawer, which closes
  when you follow a link.

## Install

```bash
bun add shadcn-sidebar
```

Peer dependencies: `react` and `react-dom` 18 or 19. Styling uses Tailwind v4 utilities
against the standard shadcn tokens (`--background`, `--accent`, `--sidebar`, …).

If your app already defines those tokens, have Tailwind scan the package:

```css
@import "tailwindcss";
@source "../node_modules/shadcn-sidebar/src";
```

If it doesn't, import the default tokens instead:

```css
@import "tailwindcss";
@import "shadcn-sidebar/styles.css";
```

## Usage

```tsx
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Newspaper, Settings } from "lucide-react"
import { AppSidebar } from "shadcn-sidebar"

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <AppSidebar
      collapseMode="icon"
      brand={{ name: "Acme", icon: Home, href: "/" }}
      dockItems={[
        { id: "home", label: "Home", icon: Home, href: "/" },
        { id: "news", label: "News", icon: Newspaper, href: "/news", badge: 4 },
      ]}
      sections={[
        {
          id: "news",
          title: "News",
          icon: Newspaper,
          items: [
            { id: "/news", title: "Top stories", href: "/news", count: 12 },
            { id: "/news/saved", title: "Saved", href: "/news/saved" },
          ],
        },
      ]}
      activeItemId={pathname}
      renderLink={({ href, children, ...props }) => (
        <Link href={href} {...props}>
          {children}
        </Link>
      )}
      user={{
        user: { name: "Rowan", email: "rowan@example.com" },
        menuItems: [{ id: "settings", label: "Settings", icon: Settings, href: "/settings" }],
        onSignOut: () => signOut(),
      }}
    >
      {children}
    </AppSidebar>
  )
}
```

### Building your own arrangement

Every piece is also exported on its own:

| Export | What it is |
| --- | --- |
| `SidebarProvider` / `useSidebar` | Collapse state (persisted or controlled), mode, variant, mobile drawer state, active ids, `renderLink`, Ctrl/Cmd+B |
| `SidebarLayout` | The resizable column and the page beside it |
| `AppDock` (`Dock`, `DockItem`, `DockIcon`, `DockLabel`) | The dock in the `sidebar`, `rail`, `floating` or `bottom` placement |
| `NavTree` | The collapsible tree; the pure accordion rules are exported too |
| `NavUser` / `useThemeMode` | The account row and menu, plus a small theme store for hosts that don't have one |
| `MobileSidebarDrawer` | The phone drawer |
| `persistentFlag` | The localStorage-backed boolean behind the collapse state |

## Demo and Storybook

`shadcn-sidebar/demo` exports `ClipWireDemo` and its mock data. ClipWire is a pretend site
for watching videos, clipping news articles, sorting both into collections and sharing
them with a team.

```bash
bun run storybook        # http://localhost:6006
bun run build-storybook  # static build in storybook-static/
```

Stories:

- **AppSidebar / ClipWire demo** — Default, IconRail, OffcanvasHidden, AlwaysOpen,
  Floating, Inset, MultipleSectionsOpen, NestedCollection, SignedOut, LoadingSession
  and Mobile.
- **Parts** — `NavTree`, `AppDock` (all four placements) and `NavUser`.

## License

MIT
