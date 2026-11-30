/**
 * Feeds the chart generator a large multi-package repo and checks the result
 * with Mermaid's real parser, the same one that runs in the browser.
 */
import mermaid from "mermaid";
import { beforeAll, describe, expect, it } from "vitest";
import { analyzeFileContent } from "../lib";
import {
  buildChart,
  buildNodeTooltips,
  escapeC4Label,
  getGraphHierarchy,
  MERMAID_MAX_TEXT_SIZE,
  toC4Alias,
  type FileInfo,
  type GraphDisplayOptions,
} from "../components/codegraph/dependency-graph-shared";
import { largeMonorepoFiles } from "./fixtures/large-monorepo";

const none: GraphDisplayOptions = {
  showNpmImports: false,
  showTypes: false,
  showPrivateFunctions: false,
  showExportedFunctions: false,
};
const all: GraphDisplayOptions = {
  showNpmImports: true,
  showTypes: true,
  showPrivateFunctions: true,
  showExportedFunctions: true,
};

const OPTION_SETS: [string, GraphDisplayOptions][] = [
  ["default", none],
  ["npm imports", { ...none, showNpmImports: true }],
  ["types", { ...none, showTypes: true }],
  ["private functions", { ...none, showPrivateFunctions: true }],
  ["exported functions", { ...none, showExportedFunctions: true }],
  ["everything", all],
];

const files = largeMonorepoFiles();

const ELEMENT = /^\s*(Component|Container_Boundary|System_Ext)\(([^,]+),/;
const REL = /^\s*Rel\(([^,]+), ([^,]+), "[^"]*"\)$/;
const STYLE = /^\s*UpdateElementStyle\(([^,]+),/;

function declaredAliases(chart: string): string[] {
  return chart.split("\n").flatMap((l) => {
    const m = l.match(ELEMENT);
    return m ? [m[2]] : [];
  });
}

beforeAll(() => {
  mermaid.initialize({
    startOnLoad: false,
    maxTextSize: MERMAID_MAX_TEXT_SIZE,
    suppressErrorRendering: true,
  });
});

describe("buildChart on a large multi-package repo", () => {
  it("uses a fixture the size of the repo that failed in the browser", () => {
    expect(files).toHaveLength(113);
    expect(new Set(files.map((f) => f.pkg)).size).toBeGreaterThanOrEqual(8);
    expect(buildChart(files, none)).toContain(
      'Component(api2client_src_core_auth_ts, "auth.ts", "TypeScript")',
    );
  });

  it.each(OPTION_SETS)("parses with Mermaid (%s)", async (_, options) => {
    const chart = buildChart(files, options);
    expect(chart.length).toBeLessThan(MERMAID_MAX_TEXT_SIZE);
    await expect(mermaid.parse(chart)).resolves.toBeTruthy();
  });

  it.each(OPTION_SETS)("puts each style statement on its own line with named arguments (%s)", (_, options) => {
    const lines = buildChart(files, options).split("\n");
    const styleLines = lines.filter((l) => l.includes("Update"));
    expect(styleLines.length).toBeGreaterThan(files.length);
    for (const line of styleLines) {
      expect(line.match(/Update/g)).toHaveLength(1);
      expect(line).toMatch(
        /^ {2}(UpdateElementStyle\([A-Za-z0-9_]+(, \$(bgColor|fontColor|borderColor)="#[0-9a-f]{6}"){2,3}\)|UpdateLayoutConfig\(\$c4ShapeInRow="\d+", \$c4BoundaryInRow="\d+"\))$/,
      );
    }
    expect(lines.join("\n")).not.toContain("UpdateBoundaryStyle");
  });

  it.each(OPTION_SETS)("gives every element a unique alias and only references declared ones (%s)", (_, options) => {
    const chart = buildChart(files, options);
    const aliases = declaredAliases(chart);
    const declared = new Set(aliases);
    expect(declared.size).toBe(aliases.length);
    for (const a of aliases) expect(a).toMatch(/^[A-Za-z0-9_]+$/);

    const styled = new Set<string>();
    for (const line of chart.split("\n")) {
      const rel = line.match(REL);
      if (rel) {
        expect(declared).toContain(rel[1]);
        expect(declared).toContain(rel[2]);
      }
      const style = line.match(STYLE);
      if (style) styled.add(style[1]);
      if (line.trimStart().startsWith("Rel(")) expect(line).toMatch(REL);
    }
    expect(styled).toEqual(declared);
  });

  it("keeps names apart that sanitise to the same alias", () => {
    const aliases = declaredAliases(buildChart(files, none));
    expect(aliases).toEqual(expect.arrayContaining(["pkg_my_lib", "pkg_my_lib_2"]));
    expect(aliases).toEqual(
      expect.arrayContaining(["ui_kit_components_my_widget_tsx", "ui_kit_components_my_widget_tsx_2"]),
    );
  });

  it("styles package and folder boundaries through UpdateElementStyle, without a fill", () => {
    const chart = buildChart(files, none);
    expect(chart).toContain(
      'UpdateElementStyle(pkg_api2client, $fontColor="#38bdf8", $borderColor="#0284c7")',
    );
    expect(chart).toContain(
      'UpdateElementStyle(pkg_api2client_src, $fontColor="#a78bfa", $borderColor="#7c3aed")',
    );
    // Mermaid draws boundaries over their contents, so a fill would hide every component.
    for (const line of chart.split("\n").filter((l) => l.includes("UpdateElementStyle(pkg_"))) {
      expect(line).not.toContain("$bgColor");
    }
  });

  it("keeps tooltips and the collapse hierarchy on the chart's aliases", () => {
    const chart = buildChart(files, all);
    const declared = new Set(declaredAliases(chart));
    const tooltips = buildNodeTooltips(files, all);
    for (const key of Object.keys(tooltips)) expect(declared).toContain(key);
    expect(tooltips.ui_kit_components_my_widget_tsx_2.title).toBe("ui-kit/components/my_widget.tsx");

    const hierarchy = getGraphHierarchy(files, all);
    for (const [parent, children] of Object.entries(hierarchy)) {
      expect(declared).toContain(parent);
      for (const c of children) expect(declared).toContain(c);
    }
    expect(hierarchy.pkg_my_lib_2).toEqual(["pkg_my_lib_2_src"]);
  });

  it("is what the parse check would have caught: Mermaid's C4 grammar has no UpdateBoundaryStyle", async () => {
    const chart = buildChart(files, none);
    const broken = `${chart}\n  UpdateBoundaryStyle(pkg_api2client, $bgColor="#0f172a")`;
    await expect(mermaid.parse(broken)).rejects.toThrow(/Lexical error on line \d+/);
  });
});

describe("hostile names", () => {
  const mk = (filePath: string, source = ""): FileInfo => {
    const parts = filePath.split("/");
    return {
      path: filePath,
      name: parts[parts.length - 1],
      id: filePath.replace(/[^a-zA-Z0-9]/g, "_"),
      pkg: parts.length > 1 ? parts[0] : "root",
      analysis: source ? analyzeFileContent(filePath, source) : undefined,
    };
  };

  it("still parses", async () => {
    const hostile = [
      mk('p/%%{init: {"theme": "forest"}}%%.ts', "export function a() {}\n"),
      mk("p/line\nbreak.ts"),
      mk('p/q"uo"te.md'),
      mk("p/comma, (paren) {brace} $dollar #hash; <b>tag</b>.ts"),
      mk("p/日本語-✨.ts"),
      mk(`p/${"x".repeat(400)}.ts`),
      mk("😀/emoji-pkg.ts"),
      mk("p/.ts"),
      mk("p/Makefile"),
    ];
    for (const options of [none, all]) {
      await expect(mermaid.parse(buildChart(hostile, options))).resolves.toBeTruthy();
    }
  });

  it("parses with an empty file list", async () => {
    await expect(mermaid.parse(buildChart([], all))).resolves.toBeTruthy();
  });
});

describe("escapeC4Label", () => {
  it("removes characters that end or hijack a C4 string", () => {
    expect(escapeC4Label('say "hi"')).toBe("say 'hi'");
    expect(escapeC4Label("%%{init}%%")).toBe("% %{init}% %");
    expect(escapeC4Label("a\nb\r\tc")).toBe("a b c");
  });

  it("keeps unicode and truncates long labels", () => {
    expect(escapeC4Label("api2client ➕")).toBe("api2client ➕");
    const long = escapeC4Label("✨".repeat(200));
    expect([...long]).toHaveLength(80);
    expect(long.endsWith("…")).toBe(true);
  });

  it("never returns an empty string", () => {
    expect(escapeC4Label("  ")).toBe("?");
  });
});

describe("toC4Alias", () => {
  it("only keeps characters the C4 lexer accepts unquoted", () => {
    expect(toC4Alias("@scope/pkg-name.v2")).toBe("_scope_pkg_name_v2");
    expect(toC4Alias("")).toBe("_");
  });
});
