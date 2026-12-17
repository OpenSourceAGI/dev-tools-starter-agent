import { describe, expect, it } from "vitest"

import { cn } from "../src/lib/utils"

describe("utils", () => {
  it("merges conflicting tailwind classes", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4")
  })
})
