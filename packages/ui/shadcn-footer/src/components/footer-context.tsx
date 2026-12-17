import { createContext, useContext } from "react"

import type { FooterRenderLink, FooterTheme } from "../lib/types"
import type { NormalizedFooterConfig } from "../lib/config"

export interface FooterContextValue {
  config: NormalizedFooterConfig
  theme: FooterTheme
  brandTheme: boolean
  renderLink: FooterRenderLink
}

const FooterContext = createContext<FooterContextValue | null>(null)

export function FooterProvider({
  value,
  children,
}: {
  value: FooterContextValue
  children: React.ReactNode
}) {
  return <FooterContext.Provider value={value}>{children}</FooterContext.Provider>
}

export function useFooter(): FooterContextValue {
  const ctx = useContext(FooterContext)
  if (!ctx) throw new Error("useFooter must be used within <Footer>")
  return ctx
}

export const defaultRenderLink: FooterRenderLink = ({
  href,
  children,
  className,
  external,
  "aria-label": ariaLabel,
}) => (
  <a
    href={href}
    className={className}
    aria-label={ariaLabel}
    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
  >
    {children}
  </a>
)
