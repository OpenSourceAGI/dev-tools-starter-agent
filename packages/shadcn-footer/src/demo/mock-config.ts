import type { FooterConfig } from "../lib/types"
import example from "../../footer.config.json" with { type: "json" }

/** Example config shipped with the package (`footer.config.json`). */
export const exampleFooterConfig = example as unknown as FooterConfig

/** Clip of the example with newsletter/CTA toggles useful for stories. */
export function withVariant(
  variant: FooterConfig["variant"],
  theme: FooterConfig["theme"] = "default",
  overrides: Partial<FooterConfig> = {},
): FooterConfig {
  return {
    ...exampleFooterConfig,
    variant,
    theme,
    ...overrides,
  }
}
