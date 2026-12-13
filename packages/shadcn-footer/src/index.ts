/**
 * @fileoverview Public entry point of `shadcn-footer`.
 *
 * `<Footer config={…} />` is the batteries-included component. Building blocks
 * and layout variants are exported for hosts that need a custom arrangement.
 * Example config and the interactive demo live behind `shadcn-footer/demo`.
 */

export { Footer, type FooterProps } from "./components/footer"
export {
  FooterProvider,
  useFooter,
  defaultRenderLink,
  type FooterContextValue,
} from "./components/footer-context"

export { BrandMark } from "./components/blocks/brand"
export { LinkColumns, NavRow } from "./components/blocks/link-columns"
export { SocialIcons } from "./components/blocks/social-icons"
export { Newsletter } from "./components/blocks/newsletter"
export { AppBadges } from "./components/blocks/app-badges"
export { CopyrightBar, LegalLinks } from "./components/blocks/copyright-bar"
export { CtaBanner, SocialProofRow } from "./components/blocks/cta-banner"

export { FooterShell, LAYOUT_BY_VARIANT } from "./components/layouts"
export * from "./components/layouts/variants"

export {
  normalizeFooterConfig,
  parseFooterConfig,
  isFooterVariant,
  isFooterTheme,
  type NormalizedFooterConfig,
} from "./lib/config"
export { cn } from "./lib/utils"

export type {
  FooterConfig,
  FooterVariant,
  FooterLargeVariant,
  FooterSmallVariant,
  FooterTheme,
  FooterBrand,
  FooterSection,
  FooterLink,
  FooterSocialLink,
  FooterNewsletter,
  FooterLegal,
  FooterCta,
  FooterAppBadge,
  FooterSocialProof,
  FooterRenderLink,
  SocialNetwork,
} from "./lib/types"

export {
  FOOTER_VARIANTS,
  FOOTER_LARGE_VARIANTS,
  FOOTER_SMALL_VARIANTS,
  FOOTER_THEMES,
} from "./lib/types"
