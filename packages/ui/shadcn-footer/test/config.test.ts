import { describe, expect, it } from "vitest"

import {
  isFooterTheme,
  isFooterVariant,
  normalizeFooterConfig,
  parseFooterConfig,
} from "../src/lib/config"
import { FOOTER_VARIANTS } from "../src/lib/types"
import example from "../footer.config.json"

describe("footer config", () => {
  it("recognizes every shipped variant and theme", () => {
    for (const variant of FOOTER_VARIANTS) {
      expect(isFooterVariant(variant)).toBe(true)
    }
    expect(isFooterVariant("large-99")).toBe(false)
    expect(isFooterTheme("default")).toBe(true)
    expect(isFooterTheme("brand")).toBe(true)
    expect(isFooterTheme("neon")).toBe(false)
  })

  it("fills defaults for an empty config", () => {
    const config = normalizeFooterConfig({})
    expect(config.variant).toBe("large-01")
    expect(config.theme).toBe("default")
    expect(config.brand.name).toBe("Acme")
    expect(config.newsletter.buttonLabel).toBe("Subscribe")
    expect(config.legal.copyright).toContain("Acme")
  })

  it("preserves example JSON fields", () => {
    const config = normalizeFooterConfig(example as Parameters<typeof normalizeFooterConfig>[0])
    expect(config.variant).toBe("large-01")
    expect(config.sections.length).toBeGreaterThanOrEqual(4)
    expect(config.social[0]?.network).toBe("x")
    expect(config.newsletter.enabled).toBe(true)
    expect(config.cta.enabled).toBe(true)
  })

  it("parses a JSON string", () => {
    const config = parseFooterConfig(JSON.stringify({ variant: "small-02", theme: "brand" }))
    expect(config.variant).toBe("small-02")
    expect(config.theme).toBe("brand")
  })

  it("coerces unknown variant/theme to defaults", () => {
    const config = normalizeFooterConfig({
      variant: "not-real" as never,
      theme: "purple" as never,
    })
    expect(config.variant).toBe("large-01")
    expect(config.theme).toBe("default")
  })
})
