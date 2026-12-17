import { describe, expect, it } from "vitest";
import { norm, seg, esc } from "../src/index.js";

describe("norm", () => {
  it("lowercases and strips punctuation", () => {
    expect(norm("Next.js")).toBe("nextjs");
    expect(norm("shadcn/ui")).toBe("shadcnui");
    expect(norm("Tailwind CSS")).toBe("tailwindcss");
    expect(norm("Hugging Face")).toBe("huggingface");
  });

  it("is stable for already-normalized keys", () => {
    expect(norm("claude")).toBe("claude");
    expect(norm("nextjs")).toBe("nextjs");
  });
});

describe("seg", () => {
  it("doubles hyphens and underscores for shields path safety", () => {
    expect(seg("PRs-welcome")).toContain("PRs--welcome");
    expect(seg("foo_bar")).toContain("foo__bar");
  });

  it("turns spaces into underscores", () => {
    expect(seg("Dev Docs")).toBe("Dev_Docs");
  });
});

describe("esc", () => {
  it("escapes double quotes for HTML attributes", () => {
    expect(esc('say "hi"')).toBe("say &quot;hi&quot;");
  });
});
