import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../src/utils/markdown";

describe("renderMarkdown", () => {
  it("renders headings, emphasis, and links", () => {
    const html = renderMarkdown(
      "# Title\n\nHello **world** and [link](https://example.com)",
    );
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>world</strong>");
    expect(html).toContain('href="https://example.com"');
  });
});
