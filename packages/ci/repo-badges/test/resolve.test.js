import { describe, expect, it } from "vitest";
import { createResolver, getPresets, listPresetNames } from "../src/index.js";

const base = { repo: "acme/widget@main" };

describe("createResolver / resolve", () => {
  const { resolve } = createResolver(base);

  it("resolves plain preset strings", () => {
    const d = resolve("claude");
    expect(d.src).toContain("img.shields.io/badge/");
    expect(d.src).toContain("logo=claude");
    expect(d.alt).toBe("Claude");
  });

  it("resolves nextjs with the simple-icons nextdotjs slug", () => {
    const d = resolve("nextjs");
    expect(d.src).toContain("logo=nextdotjs");
    expect(d.alt).toBe("Next.js");
  });

  it("treats a string value on a preset key as href", () => {
    const d = resolve({ docs: "https://example.com/docs" });
    expect(d.href).toBe("https://example.com/docs");
    expect(d.alt).toBe("Docs");
  });

  it("applies field overrides on presets", () => {
    const d = resolve({ claude: true, label: "Claude AI", color: "orange" });
    expect(d.alt).toBe("Claude AI");
    expect(d.src).toContain("orange");
  });

  it("guesses logo slug for unknown names", () => {
    const d = resolve("MyCoolTool");
    expect(d.src).toContain("logo=mycooltool");
    expect(d.alt).toBe("MyCoolTool");
  });

  it("merges custom presets from config", () => {
    const { resolve: r } = createResolver({
      ...base,
      presets: {
        "Cool Kit": { label: "Cool Kit", color: "pink", logo: "javascript" },
      },
    });
    const d = r("coolkit");
    expect(d.alt).toBe("Cool Kit");
    expect(d.src).toContain("logo=javascript");
  });

  it('skips "!name" and { off: true }', () => {
    expect(resolve("!claude")).toBeNull();
    expect(resolve({ docs: "https://x", off: true })).toBeNull();
  });

  it('returns "br" for row breaks', () => {
    expect(resolve("br")).toBe("br");
  });

  it("resolves repo-aware types from the config repo", () => {
    const d = resolve("contributors");
    expect(d.src).toBe("https://img.shields.io/github/contributors/acme/widget");
    expect(d.href).toBe("https://github.com/acme/widget/graphs/contributors");
  });

  it("pins workflow badges to the configured branch", () => {
    const d = resolve({ workflow: "ci.yml" });
    expect(d.src).toContain("ci.yml/badge.svg?branch=main");
    expect(d.href).toContain("/actions/workflows/ci.yml");
  });

  it("allows href/alt overrides on types", () => {
    const d = resolve({
      discord: "123",
      href: "https://discord.gg/invite",
      alt: "Chat",
    });
    expect(d.src).toContain("discord/123");
    expect(d.href).toBe("https://discord.gg/invite");
    expect(d.alt).toBe("Chat");
  });

  it("throws on unknown object keys", () => {
    expect(() => resolve({ notathing: true })).toThrow(/Unknown badge/);
  });

  it("defaults branch to main when @branch is omitted", () => {
    const { resolve: r, branch } = createResolver({ repo: "acme/widget" });
    expect(branch).toBe("main");
    expect(r({ workflow: "t.yml" }).src).toContain("branch=main");
  });
});

describe("getPresets / listPresetNames", () => {
  it("includes the sample stack presets", () => {
    const names = listPresetNames();
    expect(names).toEqual(expect.arrayContaining(["claude", "nextjs", "shadcn", "cloudflare"]));
  });

  it("lets custom presets win on the same normalized key", () => {
    const presets = getPresets({ claude: { label: "Custom", color: "red", logo: "claude" } });
    expect(presets.claude.label).toBe("Custom");
  });
});
