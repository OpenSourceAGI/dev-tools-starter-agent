/**
 * @fileoverview JSON-config driven `<Footer />`.
 */

import { normalizeFooterConfig } from "../lib/config"
import { cn } from "../lib/utils"
import type { FooterProps } from "../lib/types"
import { defaultRenderLink, FooterProvider } from "./footer-context"
import { LAYOUT_BY_VARIANT } from "./layouts"

export function Footer({
  config,
  variant,
  theme,
  className,
  renderLink = defaultRenderLink,
}: FooterProps) {
  const normalized = normalizeFooterConfig({
    ...config,
    variant: variant ?? config.variant,
    theme: theme ?? config.theme,
    className: className ?? config.className,
  })

  const Layout = LAYOUT_BY_VARIANT[normalized.variant]
  const brandTheme = normalized.theme === "brand"

  return (
    <FooterProvider
      value={{
        config: normalized,
        theme: normalized.theme,
        brandTheme,
        renderLink,
      }}
    >
      <div className={cn(normalized.className)}>
        <Layout />
      </div>
    </FooterProvider>
  )
}

export type { FooterProps }
