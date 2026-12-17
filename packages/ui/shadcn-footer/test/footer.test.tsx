/** @vitest-environment jsdom */
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Footer } from "../src"
import { FOOTER_VARIANTS } from "../src/lib/types"
import { withVariant } from "../src/demo/mock-config"

describe("Footer", () => {
  it("server-renders large-01 with brand, sections and copyright", () => {
    const html = renderToString(<Footer config={withVariant("large-01")} />)
    expect(html).toContain('data-footer-variant="large-01"')
    expect(html).toContain('data-footer-theme="default"')
    expect(html).toContain("Acme")
    expect(html).toContain("Product")
    expect(html).toContain("© 2026 Acme Inc.")
  })

  it("applies the brand theme surface", () => {
    const html = renderToString(<Footer config={withVariant("large-01", "brand")} />)
    expect(html).toContain('data-footer-theme="brand"')
    expect(html).toContain("bg-primary")
  })

  it("renders newsletter and CTA blocks when the layout uses them", () => {
    const newsletter = renderToString(<Footer config={withVariant("large-05")} />)
    expect(newsletter).toContain("Join our newsletter")
    expect(newsletter).toContain('type="email"')

    const cta = renderToString(<Footer config={withVariant("large-09")} />)
    expect(cta).toContain("Start your 30-day free trial")
    expect(cta).toContain("Get started")
  })

  it("renders every variant without throwing", () => {
    for (const variant of FOOTER_VARIANTS) {
      const html = renderToString(<Footer config={withVariant(variant)} />)
      expect(html).toContain(`data-footer-variant="${variant}"`)
    }
  })

  it("lets the variant prop override config.variant", () => {
    const html = renderToString(
      <Footer config={withVariant("large-01")} variant="small-02" />,
    )
    expect(html).toContain('data-footer-variant="small-02"')
  })
})
