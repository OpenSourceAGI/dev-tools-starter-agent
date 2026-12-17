/**
 * @fileoverview Public config and prop types for `shadcn-footer`.
 */

/** Large multi-column layouts (Untitled UI–inspired footer-large-01 … 16). */
export type FooterLargeVariant =
  | "large-01"
  | "large-02"
  | "large-03"
  | "large-04"
  | "large-05"
  | "large-06"
  | "large-07"
  | "large-08"
  | "large-09"
  | "large-10"
  | "large-11"
  | "large-12"
  | "large-13"
  | "large-14"
  | "large-15"
  | "large-16"

/** Compact footers (Untitled UI–inspired footer-small-01 … 04). */
export type FooterSmallVariant = "small-01" | "small-02" | "small-03" | "small-04"

export type FooterVariant = FooterLargeVariant | FooterSmallVariant

/** Neutral surface vs brand-colored treatment. */
export type FooterTheme = "default" | "brand"

export type SocialNetwork =
  | "x"
  | "twitter"
  | "linkedin"
  | "facebook"
  | "github"
  | "instagram"
  | "youtube"
  | "dribbble"
  | "angellist"
  | "discord"
  | "tiktok"

export interface FooterLink {
  label: string
  href: string
  /** Optional badge next to the label (e.g. "New"). */
  badge?: string
  external?: boolean
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterBrand {
  name: string
  href?: string
  logoSrc?: string
  logoAlt?: string
  tagline?: string
}

export interface FooterSocialLink {
  network: SocialNetwork | (string & {})
  href: string
  label?: string
}

export interface FooterNewsletter {
  enabled?: boolean
  heading?: string
  description?: string
  placeholder?: string
  buttonLabel?: string
  /** Called with the submitted email when the host wires a form handler. */
  onSubscribe?: (email: string) => void | Promise<void>
}

export interface FooterLegal {
  copyright?: string
  links?: FooterLink[]
}

export interface FooterCta {
  enabled?: boolean
  heading?: string
  description?: string
  primaryLabel?: string
  primaryHref?: string
  secondaryLabel?: string
  secondaryHref?: string
}

export interface FooterAppBadge {
  store: "apple" | "google" | "chrome" | (string & {})
  href: string
  label?: string
}

export interface FooterSocialProof {
  enabled?: boolean
  /** Short rating line, e.g. "Best Design Tool". */
  badge?: string
  /** Supporting line, e.g. "2,000+ reviews". */
  caption?: string
  /** Logo/name chips under a newsletter. */
  logos?: Array<{ name: string; src?: string }>
}

/**
 * JSON-serializable footer configuration.
 * Handlers like `newsletter.onSubscribe` are optional runtime-only fields.
 */
export interface FooterConfig {
  variant?: FooterVariant
  theme?: FooterTheme
  brand?: FooterBrand
  sections?: FooterSection[]
  social?: FooterSocialLink[]
  newsletter?: FooterNewsletter
  legal?: FooterLegal
  cta?: FooterCta
  appBadges?: FooterAppBadge[]
  socialProof?: FooterSocialProof
  /** Optional horizontal nav used by simpler large/small layouts. */
  navLinks?: FooterLink[]
  className?: string
}

/** Props accepted by `<Footer />`. */
export interface FooterProps {
  config: FooterConfig
  /** Overrides `config.variant`. */
  variant?: FooterVariant
  /** Overrides `config.theme`. */
  theme?: FooterTheme
  className?: string
  /**
   * Custom link renderer (Next.js `<Link>`, React Router, …).
   * Defaults to a plain `<a>`.
   */
  renderLink?: FooterRenderLink
}

export type FooterRenderLink = (props: {
  href: string
  children: React.ReactNode
  className?: string
  external?: boolean
  "aria-label"?: string
}) => React.ReactNode

/** All supported layout ids, for Storybook / docs. */
export const FOOTER_LARGE_VARIANTS: readonly FooterLargeVariant[] = [
  "large-01",
  "large-02",
  "large-03",
  "large-04",
  "large-05",
  "large-06",
  "large-07",
  "large-08",
  "large-09",
  "large-10",
  "large-11",
  "large-12",
  "large-13",
  "large-14",
  "large-15",
  "large-16",
] as const

export const FOOTER_SMALL_VARIANTS: readonly FooterSmallVariant[] = [
  "small-01",
  "small-02",
  "small-03",
  "small-04",
] as const

export const FOOTER_VARIANTS: readonly FooterVariant[] = [
  ...FOOTER_LARGE_VARIANTS,
  ...FOOTER_SMALL_VARIANTS,
] as const

export const FOOTER_THEMES: readonly FooterTheme[] = ["default", "brand"] as const
