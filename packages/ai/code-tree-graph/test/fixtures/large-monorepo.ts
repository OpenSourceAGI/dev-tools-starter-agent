/**
 * A 113-file, multi-package monorepo fixture for graph generator regression
 * tests. It mirrors the shape that broke Mermaid in the browser (an
 * `api2client` package with nested `src/` folders next to several others) and
 * mixes in the names that tend to produce invalid C4 source: route groups,
 * quotes, commas, `%%`, unicode, ids that collide once sanitised, and packages
 * whose names collide once sanitised (`my-lib` / `my_lib`).
 */
import path from "node:path";
import { analyzeFileContent } from "../../lib";
import type { FileInfo } from "../../components/codegraph/dependency-graph-shared";

const LAYOUT: Record<string, string[]> = {
  api2client: [
    "src/core/auth.ts",
    "src/core/client.ts",
    "src/core/request.ts",
    "src/core/retry.ts",
    "src/core/errors.ts",
    "src/core/types.ts",
    "src/endpoints/users.ts",
    "src/endpoints/posts.ts",
    "src/endpoints/comments.ts",
    "src/endpoints/search.ts",
    "src/endpoints/billing.ts",
    "src/endpoints/webhooks.ts",
    "src/utils/url.ts",
    "src/utils/headers.ts",
    "src/utils/json.ts",
    "src/utils/cache.ts",
    "src/index.ts",
    "index.ts",
    "cli.ts",
  ],
  "grab-url": [
    "src/grab.ts",
    "src/grab-types.ts",
    "src/mock-server.ts",
    "src/log.ts",
    "src/spinner.ts",
    "src/retry.ts",
    "src/cache.ts",
    "src/debounce.ts",
    "src/polling.ts",
    "src/pagination.ts",
    "src/regrab.ts",
    "src/index.ts",
    "test/grab.test.ts",
    "test/mock.test.ts",
    "index.ts",
  ],
  "ui-kit": [
    "components/Button.tsx",
    "components/Button (copy).tsx",
    "components/my-widget.tsx",
    "components/my_widget.tsx",
    "components/Card.tsx",
    "components/Dialog.tsx",
    "components/Menu.tsx",
    "components/Tooltip.tsx",
    "components/Tabs.tsx",
    "components/Table.tsx",
    "components/Input.tsx",
    "components/Select.tsx",
    "hooks/use-theme.ts",
    "hooks/use-media.ts",
    "hooks/use-toast.ts",
    "hooks/use-debounce.ts",
    "lib/cn.ts",
    "lib/colors.ts",
    "lib/tokens-types.ts",
    "index.ts",
  ],
  "docs-site": [
    "app/(marketing)/page.tsx",
    "app/(marketing)/layout.tsx",
    "app/docs/[slug]/page.tsx",
    "app/docs/layout.tsx",
    "app/api/search/route.ts",
    "app/layout.tsx",
    "content/intro.md",
    'content/we"ird-name.md',
    "content/notes%%draft.md",
    "content/100%-guide.md",
    "lib/source.ts",
    "lib/metadata.ts",
    "lib/résumé-✨.ts",
    "lib/a,b.ts",
    "next.config.mjs",
  ],
  "my-lib": ["src/a.ts", "src/b.ts", "src/c.ts", "src/index.ts"],
  my_lib: ["src/a.ts", "src/b.ts", "src/index.ts"],
  "@scope": ["core/x.ts", "core/y.ts"],
  "cli-tools": [
    "bin/run.js",
    "bin/init.js",
    "bin/deploy.js",
    "src/commands/build.ts",
    "src/commands/dev.ts",
    "src/commands/lint.ts",
    "src/config.ts",
    "src/logger.ts",
    "src/prompts.ts",
    "src/index.ts",
    "templates/basic.json",
    "templates/react.json",
  ],
  shared: [
    "src/env.ts",
    "src/constants.ts",
    "src/types.ts",
    "src/validators.ts",
    "src/dates.ts",
    "src/strings.ts",
    "src/numbers.ts",
    "src/arrays.ts",
    "src/objects.ts",
    "src/promises.ts",
    "src/index.ts",
  ],
  server: [
    "src/app.ts",
    "src/routes/users.ts",
    "src/routes/auth.ts",
    "src/middleware/cors.ts",
    "src/middleware/session.ts",
    "src/db/schema.ts",
    "src/db/client.ts",
    "src/db/migrations/0001_init.ts",
    "src/index.ts",
  ],
  "": [
    "tool.ts",
    "a very long file name that keeps going to stress label widths in the C4 layout engine.ts",
    "eslint.config.mjs",
  ],
};

const NPM = [
  "react",
  "zod",
  "@tanstack/react-query",
  "lodash/fp",
  "node:fs",
  "next/link",
  "@scope/pkg-name.v2",
  "drizzle-orm",
];

const CODE = /\.(ts|tsx|js|mjs)$/;

function relImport(from: string, to: string): string {
  const rel = path.posix.relative(path.posix.dirname(from), to.replace(CODE, ""));
  return rel.startsWith(".") ? rel : `./${rel}`;
}

function identifier(filePath: string): string {
  const base = path.posix.basename(filePath).replace(/\.[^.]+$/, "");
  const camel = base
    .replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ""))
    .replace(/^[^a-zA-Z_$]+/, "");
  return camel || "anon";
}

function source(filePath: string, siblings: string[], index: number): string {
  const name = identifier(filePath);
  const pascal = name[0].toUpperCase() + name.slice(1);
  const lines: string[] = [];
  const next = siblings[(index + 1) % siblings.length];
  const far = siblings[(index + 3) % siblings.length];
  for (const target of new Set([next, far])) {
    if (target === filePath) continue;
    const imported = identifier(target);
    const importedType = imported[0].toUpperCase() + imported.slice(1);
    lines.push(
      `import { ${imported}, type ${importedType}Options } from "${relImport(filePath, target)}";`,
    );
  }
  if (!filePath.startsWith("shared/")) {
    lines.push(`import type { SharedTypes } from "${relImport(filePath, "shared/src/types.ts")}";`);
  }
  lines.push(`import npm${index} from "${NPM[index % NPM.length]}";`);
  lines.push(`export interface ${pascal}Options { retries?: number; label: string }`);
  lines.push(`export type ${pascal}Result = { ok: boolean };`);
  lines.push(`export function ${name}(opts: ${pascal}Options): ${pascal}Result { return { ok: !!opts }; }`);
  lines.push(`export class ${pascal}Store {}`);
  lines.push(`function $internal${index}() { return npm${index}; }`);
  lines.push(`function _helper() { return $internal${index}(); }`);
  lines.push(`interface Hidden${pascal} { secret: string }`);
  return `${lines.join("\n")}\n`;
}

/** Build the fixture in scan order, with ids made the same way `DependencyGraph` makes them. */
export function largeMonorepoFiles(): FileInfo[] {
  const files: FileInfo[] = [];
  for (const [pkg, rels] of Object.entries(LAYOUT)) {
    const paths = rels.map((r) => (pkg ? `${pkg}/${r}` : r));
    const code = paths.filter((p) => CODE.test(p));
    for (const filePath of paths) {
      const parts = filePath.split("/");
      const isCode = CODE.test(filePath);
      files.push({
        path: filePath,
        name: parts[parts.length - 1],
        id: filePath.replace(/[^a-zA-Z0-9]/g, "_"),
        pkg: parts.length > 1 ? parts[0] : "root",
        description: isCode ? `Handles "${identifier(filePath)}" (100% typed, a,b)` : undefined,
        analysis: isCode
          ? analyzeFileContent(filePath, source(filePath, code, code.indexOf(filePath)))
          : undefined,
      });
    }
  }
  return files;
}
