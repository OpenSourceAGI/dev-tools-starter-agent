import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MERMAID_MAX_TEXT_SIZE } from "../components/codegraph/dependency-graph-shared";
import { checkChartSize, describeMermaidError } from "../components/codegraph/mermaid-error";

const LEXICAL_ERROR = [
  "Lexical error on line 3. Unrecognized text.",
  '...rColor="#94a3b8")  UpdateBoundaryStyle(',
  "----------------------^",
].join("\n");

const CHART = [
  "C4Container",
  '  Component(a, "a.ts", "TypeScript")',
  '  UpdateBoundaryStyle(pkg_a, $bgColor="#0f172a")',
  '  UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="2")',
].join("\n");

const render = vi.fn();
vi.mock("mermaid", () => ({
  default: { initialize: vi.fn(), render: (...args: unknown[]) => render(...args) },
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("describeMermaidError", () => {
  it("keeps the first line and quotes the chart around the failing line", () => {
    const d = describeMermaidError(new Error(LEXICAL_ERROR), CHART);
    expect(d.message).toBe("Lexical error on line 3. Unrecognized text.");
    expect(d.excerpt).toBe(
      [
        '  1 | C4Container',
        '  2 |   Component(a, "a.ts", "TypeScript")',
        '> 3 |   UpdateBoundaryStyle(pkg_a, $bgColor="#0f172a")',
        '  4 |   UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="2")',
      ].join("\n"),
    );
  });

  it("accepts non-Error values and messages without a line number", () => {
    expect(describeMermaidError({ message: "boom" }, CHART)).toEqual({ message: "boom" });
    expect(describeMermaidError("plain", CHART)).toEqual({ message: "plain" });
    expect(describeMermaidError("", CHART).message).toBe("Unknown Mermaid error");
  });
});

describe("checkChartSize", () => {
  it("only flags charts over the limit", () => {
    expect(checkChartSize("C4Container")).toBeNull();
    expect(checkChartSize("x".repeat(MERMAID_MAX_TEXT_SIZE + 1))?.message).toMatch(
      /above Mermaid's 500,000 character limit/,
    );
  });
});

describe("MermaidClient", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    render.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  async function mount(chart: string) {
    const { MermaidClient } = await import("../components/codegraph/mermaid");
    await act(async () => {
      root.render(createElement(MermaidClient, { chart }));
    });
    await vi.waitFor(() => {
      if (!container.querySelector('[role="alert"]')) throw new Error("no alert yet");
    });
    return container.querySelector('[role="alert"]')!;
  }

  it("shows the Mermaid error instead of staying on the loading state", async () => {
    render.mockRejectedValue(new Error(LEXICAL_ERROR));
    const alert = await mount(CHART);
    expect(alert.textContent).toContain("Could not render the dependency graph");
    expect(alert.textContent).toContain("Lexical error on line 3");
    expect(alert.querySelector("pre")?.textContent).toContain('> 3 |   UpdateBoundaryStyle(pkg_a');
    expect(container.textContent).not.toContain("Loading graph");
  });

  it("refuses charts over the size limit without calling Mermaid", async () => {
    const alert = await mount(`C4Container\n${"x".repeat(MERMAID_MAX_TEXT_SIZE)}`);
    expect(alert.textContent).toContain("character limit");
    expect(render).not.toHaveBeenCalled();
  });
});
