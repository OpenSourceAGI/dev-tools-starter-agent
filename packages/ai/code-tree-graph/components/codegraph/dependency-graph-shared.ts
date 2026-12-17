/**
 * Shared utility functions, logic, and tooltip builders for the dependency graph and its components.
 */
import type { FileAnalysis } from "../../lib";

export interface FileInfo {
  path: string;
  name: string;
  id: string;
  pkg: string;
  description?: string;
  analysis?: FileAnalysis;
}

export interface GraphDisplayOptions {
  showNpmImports: boolean;
  showTypes: boolean;
  showPrivateFunctions: boolean;
  showExportedFunctions: boolean;
}

export interface MermaidTooltipData {
  title: string;
  description?: string;
  exports?: string[];
  functions?: string[];
  types?: string[];
  href?: string;
}

/**
 * Largest chart source Mermaid is allowed to parse. Mermaid's own default is
 * 50 000 characters, which a ~100-file repo with symbol nodes exceeds several
 * times over. `maxEdges` is not needed: Mermaid only enforces it for flowcharts.
 */
export const MERMAID_MAX_TEXT_SIZE = 500_000;

/** Longest label emitted for a node; longer names are truncated with an ellipsis. */
const MAX_LABEL_LENGTH = 80;

type Palette = { bg: string; border: string; font: string };

const NODE_COLORS = {
  entry: { bg: "#14532d", border: "#22c55e", font: "#f0fdf4" },
  core: { bg: "#1d4ed8", border: "#60a5fa", font: "#eff6ff" },
  types: { bg: "#7e22ce", border: "#c084fc", font: "#faf5ff" },
  util: { bg: "#334155", border: "#94a3b8", font: "#f8fafc" },
  npm: { bg: "#7c2d12", border: "#fb923c", font: "#fff7ed" },
  fn: { bg: "#14532d", border: "#4ade80", font: "#ecfdf5" },
  exportFn: { bg: "#164e63", border: "#22d3ee", font: "#ecfeff" },
  typeNode: { bg: "#581c87", border: "#c084fc", font: "#faf5ff" },
} as const satisfies Record<string, Palette>;

/**
 * Boundaries get no background: Mermaid paints boundary rectangles after the
 * components inside them, so any fill hides every box in the package.
 */
const BOUNDARY_COLORS = {
  pkg: { border: "#0284c7", font: "#38bdf8" },
  dir: { border: "#7c3aed", font: "#a78bfa" },
} as const satisfies Record<string, Partial<Palette>>;

type SymbolKind = "private_fn" | "exported_fn" | "type";

/**
 * Turn any string into a C4 alias. Mermaid's C4 lexer reads an unquoted
 * argument as everything up to the next comma (newlines included), so aliases
 * are restricted to `[A-Za-z0-9_]`.
 */
export function toC4Alias(value: string): string {
  return value.replace(/[^a-zA-Z0-9_]/g, "_") || "_";
}

/**
 * Make a value safe inside a quoted C4 argument. The C4 lexer ends a string
 * at the first `"` and has no escape sequence, and Mermaid scans the whole
 * source for `%%{...}%%` directives before parsing, so both are neutralised.
 */
export function escapeC4Label(value: string, maxLength = MAX_LABEL_LENGTH): string {
  const clean = value
    .replace(/"/g, "'")
    .replace(/%%/g, "% %")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const chars = [...clean];
  const text = chars.length > maxLength ? `${chars.slice(0, maxLength - 1).join("")}…` : clean;
  return text || "?";
}

function resolveImport(fromPath: string, importPath: string): string {
  const dir = fromPath.split("/").slice(0, -1);
  const parts = importPath.replace(/\.(js|ts|mjs|mts)$/, "").split("/");
  const resolved = [...dir];
  for (const p of parts) {
    if (p === "..") resolved.pop();
    else if (p !== ".") resolved.push(p);
  }
  return resolved.join("/");
}

function uniqueNames(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function classifyFile(f: FileInfo): keyof typeof NODE_COLORS {
  if (f.name === "index.ts" || f.name === "index.js") return "entry";
  if (f.name.includes("type")) return "types";
  if (
    f.analysis?.exports.some((e) => e.kind === "function" || e.kind === "class")
  )
    return "core";
  return "util";
}

function fileExtTech(f: FileInfo): string {
  const ext = f.name.split(".").pop() ?? "";
  const map: Record<string, string> = {
    ts: "TypeScript",
    tsx: "React TSX",
    js: "JavaScript",
    jsx: "React JSX",
    mjs: "ESModule",
    md: "Markdown",
    json: "JSON",
  };
  return map[ext] ?? ext;
}

function privateFunctionNames(f: FileInfo): string[] {
  return uniqueNames(f.analysis?.functions.map((i) => i.name) ?? []);
}

function exportedFunctionNames(f: FileInfo): string[] {
  return uniqueNames(
    f.analysis?.exports
      .filter((i) => i.kind === "function" || i.kind === "class")
      .map((i) => i.name) ?? [],
  );
}

function typeNames(f: FileInfo): string[] {
  return uniqueNames([
    ...(f.analysis?.types.map((i) => i.name) ?? []),
    ...(f.analysis?.exports.filter((i) => i.kind === "type").map((i) => i.name) ?? []),
  ]);
}

interface SymbolNode {
  alias: string;
  name: string;
  kind: SymbolKind;
}

interface DirBoundary {
  alias: string;
  name: string;
  files: FileInfo[];
}

interface PackageBoundary {
  alias: string;
  name: string;
  dirs: DirBoundary[];
  rootFiles: FileInfo[];
}

/**
 * Every node of the graph with its final, unique C4 alias. The chart, the
 * tooltips and the collapse hierarchy are all derived from this, so they agree
 * on ids even when two names sanitise to the same alias.
 */
interface GraphModel {
  packages: PackageBoundary[];
  fileAlias: Map<FileInfo, string>;
  symbols: Map<FileInfo, SymbolNode[]>;
  npm: Map<string, string>;
}

function createAliasRegistry() {
  const used = new Set<string>();
  return (preferred: string): string => {
    const base = toC4Alias(preferred);
    let alias = base;
    for (let n = 2; used.has(alias); n++) alias = `${base}_${n}`;
    used.add(alias);
    return alias;
  };
}

function relativeToPackage(f: FileInfo): string {
  if (f.pkg === "root") return f.name;
  return f.path.startsWith(`${f.pkg}/`) ? f.path.slice(f.pkg.length + 1) : f.name;
}

function buildGraphModel(files: FileInfo[], options: GraphDisplayOptions): GraphModel {
  const alias = createAliasRegistry();

  const byPkg = new Map<string, FileInfo[]>();
  for (const f of files) {
    if (!byPkg.has(f.pkg)) byPkg.set(f.pkg, []);
    byPkg.get(f.pkg)!.push(f);
  }

  const packages: PackageBoundary[] = [];
  for (const [pkg, pkgFiles] of byPkg) {
    const pkgAlias = alias(`pkg_${pkg}`);
    const dirs = new Map<string, FileInfo[]>();
    const rootFiles: FileInfo[] = [];
    for (const f of pkgFiles) {
      const parts = relativeToPackage(f).split("/");
      if (parts.length > 1) {
        if (!dirs.has(parts[0])) dirs.set(parts[0], []);
        dirs.get(parts[0])!.push(f);
      } else {
        rootFiles.push(f);
      }
    }
    packages.push({
      alias: pkgAlias,
      name: pkg,
      dirs: [...dirs].map(([name, dirFiles]) => ({
        alias: alias(`${pkgAlias}_${name}`),
        name,
        files: dirFiles,
      })),
      rootFiles,
    });
  }

  // Files are aliased in emit order (sub-directories before root files) so the
  // first file to claim an id keeps it unchanged.
  const fileAlias = new Map<FileInfo, string>();
  for (const p of packages) {
    for (const d of p.dirs) for (const f of d.files) fileAlias.set(f, alias(f.id));
    for (const f of p.rootFiles) fileAlias.set(f, alias(f.id));
  }

  const symbols = new Map<FileInfo, SymbolNode[]>();
  for (const f of files) {
    if (!f.analysis) continue;
    const id = fileAlias.get(f)!;
    const nodes: SymbolNode[] = [];
    const add = (kind: SymbolKind, names: string[]) => {
      for (const name of names) nodes.push({ alias: alias(`${id}__${kind}_${name}`), name, kind });
    };
    if (options.showPrivateFunctions) add("private_fn", privateFunctionNames(f));
    if (options.showExportedFunctions) add("exported_fn", exportedFunctionNames(f));
    if (options.showTypes) add("type", typeNames(f));
    if (nodes.length) symbols.set(f, nodes);
  }

  const npm = new Map<string, string>();
  if (options.showNpmImports) {
    for (const f of files) {
      for (const pkg of f.analysis?.npmImports ?? []) {
        if (!npm.has(pkg)) npm.set(pkg, alias(`npm_${pkg}`));
      }
    }
  }

  return { packages, fileAlias, symbols, npm };
}

function styleLine(alias: string, c: Partial<Palette>): string {
  const args = [
    c.bg && `$bgColor="${c.bg}"`,
    c.font && `$fontColor="${c.font}"`,
    c.border && `$borderColor="${c.border}"`,
  ].filter(Boolean);
  return `  UpdateElementStyle(${alias}, ${args.join(", ")})`;
}

export function buildChart(
  files: FileInfo[],
  options: GraphDisplayOptions,
): string {
  const model = buildGraphModel(files, options);
  const { fileAlias } = model;
  const lines: string[] = ["C4Container"];
  const styles: string[] = [];

  const component = (f: FileInfo, indent: string) => {
    const id = fileAlias.get(f)!;
    styles.push(styleLine(id, NODE_COLORS[classifyFile(f)]));
    lines.push(
      `${indent}Component(${id}, "${escapeC4Label(f.name)}", "${escapeC4Label(fileExtTech(f))}")`,
    );
  };

  // Emit Container_Boundary per package, nested by subdirectory
  for (const p of model.packages) {
    styles.push(styleLine(p.alias, BOUNDARY_COLORS.pkg));
    lines.push(`  Container_Boundary(${p.alias}, "${escapeC4Label(p.name)} ➕") {`);
    for (const d of p.dirs) {
      styles.push(styleLine(d.alias, BOUNDARY_COLORS.dir));
      lines.push(`    Container_Boundary(${d.alias}, "${escapeC4Label(d.name)}/ ➕") {`);
      for (const f of d.files) component(f, "      ");
      lines.push(`    }`);
    }
    for (const f of p.rootFiles) component(f, "    ");
    lines.push(`  }`);
  }

  // Symbol nodes (private functions, exported functions, types) as top-level components
  const symbolTech: Record<SymbolKind, string> = {
    private_fn: "Function",
    exported_fn: "Export",
    type: "Type",
  };
  const symbolColor: Record<SymbolKind, Palette> = {
    private_fn: NODE_COLORS.fn,
    exported_fn: NODE_COLORS.exportFn,
    type: NODE_COLORS.typeNode,
  };
  for (const nodes of model.symbols.values()) {
    for (const s of nodes) {
      lines.push(`  Component(${s.alias}, "${escapeC4Label(s.name)}", "${symbolTech[s.kind]}")`);
      styles.push(styleLine(s.alias, symbolColor[s.kind]));
    }
  }

  // NPM external systems
  for (const [pkg, id] of model.npm) {
    lines.push(`  System_Ext(${id}, "${escapeC4Label(pkg)}", "npm package")`);
    styles.push(styleLine(id, NODE_COLORS.npm));
  }

  lines.push("");

  // Relationships: file-to-file imports
  const byPath = new Map<string, FileInfo>();
  for (const f of files) {
    byPath.set(f.path, f);
    byPath.set(f.path.replace(/\.[^.]+$/, ""), f);
  }

  const fileEdges = new Map<
    string,
    { from: string; to: string; valueNames: Set<string>; typeNames: Set<string> }
  >();
  const getFileEdge = (from: string, to: string) => {
    const key = `${from}->${to}`;
    let edge = fileEdges.get(key);
    if (!edge) {
      edge = { from, to, valueNames: new Set(), typeNames: new Set() };
      fileEdges.set(key, edge);
    }
    return edge;
  };

  for (const f of files) {
    if (!f.analysis) continue;
    for (const imp of f.analysis.localImports) {
      const target = byPath.get(resolveImport(f.path, imp));
      if (target && target !== f) getFileEdge(fileAlias.get(f)!, fileAlias.get(target)!);
    }
  }

  // Collect symbol import details
  if (options.showExportedFunctions || options.showTypes) {
    for (const f of files) {
      if (!f.analysis) continue;
      for (const imported of f.analysis.localImportSymbols ?? []) {
        const target = byPath.get(resolveImport(f.path, imported.source));
        if (!target || target === f) continue;
        const fileEdge = getFileEdge(fileAlias.get(f)!, fileAlias.get(target)!);
        if (options.showExportedFunctions)
          for (const v of imported.valueNames) fileEdge.valueNames.add(v);
        if (options.showTypes)
          for (const t of imported.typeNames) fileEdge.typeNames.add(t);
      }
    }
  }

  for (const edge of fileEdges.values()) {
    const valueParts = options.showExportedFunctions
      ? uniqueNames([...edge.valueNames]).slice(0, 5)
      : [];
    const typeParts = options.showTypes
      ? uniqueNames([...edge.typeNames])
          .slice(0, 3)
          .map((n) => `type ${n}`)
      : [];
    const label = [...valueParts, ...typeParts].join(", ") || "imports";
    lines.push(`  Rel(${edge.from}, ${edge.to}, "${escapeC4Label(label, 160)}")`);
  }

  // Symbol relationships
  for (const [f, nodes] of model.symbols) {
    for (const s of nodes) {
      if (s.kind === "private_fn") lines.push(`  Rel(${fileAlias.get(f)}, ${s.alias}, "defines")`);
      else if (s.kind === "type") lines.push(`  Rel(${fileAlias.get(f)}, ${s.alias}, "declares")`);
    }
  }

  // NPM import relationships
  for (const f of files) {
    for (const pkg of new Set(f.analysis?.npmImports ?? [])) {
      const target = model.npm.get(pkg);
      if (target) lines.push(`  Rel(${fileAlias.get(f)}, ${target}, "uses")`);
    }
  }

  lines.push("");

  // Mermaid's C4 grammar has no UpdateBoundaryStyle (emitting it is a lexical
  // error that fails the whole chart), but UpdateElementStyle also resolves
  // boundary aliases, so boundaries are styled through it as well.
  lines.push(...styles);

  // Layout
  lines.push(`  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="2")`);

  return lines.join("\n");
}

export function buildNodeTooltips(
  files: FileInfo[],
  options: GraphDisplayOptions,
  npmMetadata?: Record<string, any>,
): Record<string, MermaidTooltipData> {
  const model = buildGraphModel(files, options);
  const tooltips: Record<string, MermaidTooltipData> = {};

  for (const file of files) {
    const exportNames =
      file.analysis?.exports.map((item) => item.name).filter(Boolean) ?? [];
    const functionNames =
      file.analysis?.functions.map((item) => item.name).filter(Boolean) ?? [];
    const allTypeNames = [
      ...(file.analysis?.types.map((item) => item.name).filter(Boolean) ?? []),
      ...(file.analysis?.exports
        .filter((item) => item.kind === "type")
        .map((item) => item.name)
        .filter(Boolean) ?? []),
    ];

    tooltips[model.fileAlias.get(file)!] = {
      title: file.path,
      description: file.description,
      exports: exportNames.slice(0, 8),
      functions: functionNames.slice(
        0,
        options.showPrivateFunctions || options.showExportedFunctions ? 8 : 5,
      ),
      types: [...new Set(allTypeNames)].slice(0, options.showTypes ? 8 : 5),
    };

    const kindLabel: Record<SymbolKind, string> = {
      private_fn: "Private function",
      exported_fn: "Exported function",
      type: "Type",
    };
    for (const s of model.symbols.get(file) ?? []) {
      tooltips[s.alias] = {
        title: s.name,
        description: `${kindLabel[s.kind]} from ${file.path}`,
      };
    }
  }

  for (const [pkg, nodeId] of model.npm) {
    let description = "npm package dependency";

    if (npmMetadata && npmMetadata[pkg]) {
      const meta = npmMetadata[pkg];
      if (!meta._loading && !meta._error && meta.name) {
        description = `**${meta.name}**\n\n${meta.description || ""}\n`;
        const latest = meta.version ?? meta["dist-tags"]?.latest;
        if (latest) description += `\n**Latest:** \`${latest}\``;
        if (meta.author?.name)
          description += `\n**Author:** ${meta.author.name}`;
        if (meta.license) description += `\n**License:** ${meta.license}`;
        if (meta.lastUpdated)
          description += `\n**Last updated:** ${meta.lastUpdated}`;
      } else if (meta._loading) {
        description = "Loading package metadata...";
      }
    }

    tooltips[nodeId] = {
      title: pkg,
      description,
      href: `https://npmgraph.js.org/?q=${encodeURIComponent(pkg)}`,
    };
  }

  return tooltips;
}

export function getGraphHierarchy(
  files: FileInfo[],
  options: GraphDisplayOptions,
): Record<string, string[]> {
  const model = buildGraphModel(files, options);
  const hierarchy: Record<string, string[]> = {};

  for (const p of model.packages) {
    hierarchy[p.alias] = p.rootFiles.map((f) => model.fileAlias.get(f)!);
    for (const d of p.dirs) {
      hierarchy[p.alias].push(d.alias);
      hierarchy[d.alias] = d.files.map((f) => model.fileAlias.get(f)!);
    }
  }

  for (const f of files) {
    if (!f.analysis) continue;
    const nodes = model.symbols.get(f);
    if (nodes) hierarchy[model.fileAlias.get(f)!] = nodes.map((s) => s.alias);
  }
  return hierarchy;
}
