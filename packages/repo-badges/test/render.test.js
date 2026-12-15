import { describe, expect, it } from "vitest";
import { createResolver, generate } from "../src/index.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

describe("render", () => {
  const { render } = createResolver({ repo: "acme/widget@main" });

  it("wraps linked badges in <a><img></a>", () => {
    const html = render({ docs: "https://example.com/docs" });
    expect(html).toMatch(/^<a href="https:\/\/example.com\/docs"><img /);
    expect(html).toContain('alt="Docs"');
    expect(html).toContain("src=");
  });

  it("renders br as a break tag", () => {
    expect(render("br")).toBe("<br />");
  });

  it("returns null for disabled items", () => {
    expect(render("!stars")).toBeNull();
  });

  it("passes height and width through", () => {
    const html = render({ img: "https://example.com/b.png", w: "800px", h: "40px" });
    expect(html).toContain('width="800px"');
    expect(html).toContain('height="40px"');
  });

  it("escapes quotes in attributes", () => {
    const html = render({
      img: "https://example.com/a.png",
      alt: 'say "hi"',
      href: 'https://example.com/?q="x"',
    });
    expect(html).toContain('alt="say &quot;hi&quot;"');
    expect(html).toContain('href="https://example.com/?q=&quot;x&quot;"');
  });
});

describe("generate", () => {
  it("builds a centered paragraph block", () => {
    const { html, lines } = generate({
      repo: "acme/widget@main",
      items: ["claude", "br", { docs: "https://example.com" }],
    });
    expect(html.startsWith('<p align="center">')).toBe(true);
    expect(html.endsWith("</p>\n")).toBe(true);
    expect(lines).toHaveLength(3);
    expect(lines[1]).toBe("  <br />");
  });

  it("filters out disabled items", () => {
    const { lines } = generate({
      repo: "acme/widget@main",
      items: ["claude", "!nextjs", { off: true, docs: "https://x" }],
    });
    expect(lines).toHaveLength(1);
  });

  it("renders the debate-ai sample config without throwing", () => {
    const cfg = JSON.parse(
      readFileSync(join(__dirname, "../examples/badges.config.json"), "utf8"),
    );
    const { html, lines } = generate(cfg);
    expect(lines.length).toBeGreaterThan(10);
    expect(html).toContain("debate/debate-ai.com");
    expect(html).toContain("cloudflare-workers-deploy.yml");
    expect(html).toContain("logo=claude");
    expect(html).toContain("logo=nextdotjs");
  });
});
