import { describe, expect, it } from "vitest";
import mermaid from "mermaid";
import { analyzeFileContent } from "../lib";
import {
  buildChart,
  type FileInfo,
  type GraphDisplayOptions,
} from "../components/codegraph/dependency-graph-shared";

const file = (filePath: string, source: string): FileInfo => {
  const parts = filePath.split("/");
  return {
    path: filePath,
    name: parts[parts.length - 1],
    id: filePath.replace(/[^a-zA-Z0-9]/g, "_"),
    pkg: parts.length > 1 ? parts[0] : "root",
    description: 'Says "hi" & more',
    analysis: analyzeFileContent(filePath, source),
  };
};

const FILES: FileInfo[] = [
  file(
    "app/index.ts",
    'import { helper } from "./lib/helper";\nimport type { Opts } from "./types";\nimport React from "react";\nexport function main() { helper(); }\nfunction secret() {}\n',
  ),
  file(
    "app/lib/helper.ts",
    'import "../index";\nexport function helper(): void {}\nexport type Shape = { a: number };\nconst internal = () => 1;\n',
  ),
  file("app/lib/deep/util.ts", 'import { helper } from "../helper";\nexport const u = helper;\n'),
  file("app/types.ts", "export interface Opts { x: number }\ninterface Hidden {}\n"),
  file("tool.ts", 'import zod from "zod";\nexport const VERSION = "1";\n'),
  { path: "app/readme.md", name: "readme.md", id: "app_readme_md", pkg: "app" },
];

const optionSets: Record<string, GraphDisplayOptions> = {
  none: {
    showNpmImports: false,
    showTypes: false,
    showPrivateFunctions: false,
    showExportedFunctions: false,
  },
  all: {
    showNpmImports: true,
    showTypes: true,
    showPrivateFunctions: true,
    showExportedFunctions: true,
  },
};

describe("generated chart is valid Mermaid C4", () => {
  mermaid.initialize({ startOnLoad: false, securityLevel: "loose" });

  for (const [name, options] of Object.entries(optionSets)) {
    it(`parses with options: ${name}`, async () => {
      const chart = buildChart(FILES, options);
      expect(chart).toContain("Container_Boundary");
      const result = await mermaid.parse(chart);
      expect(result).toMatchObject({ diagramType: "c4" });
    });
  }

  it("rejects a chart with the unsupported UpdateBoundaryStyle statement", async () => {
    const chart = buildChart(FILES, optionSets.none).replace(
      "  UpdateLayoutConfig",
      '  UpdateBoundaryStyle(pkg_app, $bgColor="#0f172a")\n  UpdateLayoutConfig',
    );
    await expect(mermaid.parse(chart)).rejects.toThrow();
  });
});
