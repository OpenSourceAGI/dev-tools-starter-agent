/**
 * @fileoverview Normalize and validate footer JSON config.
 */

import {
  FOOTER_THEMES,
  FOOTER_VARIANTS,
  type FooterConfig,
  type FooterTheme,
  type FooterVariant,
} from "./types"

const VARIANT_SET = new Set<string>(FOOTER_VARIANTS)
const THEME_SET = new Set<string>(FOOTER_THEMES)

export function isFooterVariant(value: unknown): value is FooterVariant {
  return typeof value === "string" && VARIANT_SET.has(value)
}

export function isFooterTheme(value: unknown): value is FooterTheme {
  return typeof value === "string" && THEME_SET.has(value)
}

export interface NormalizedFooterConfig extends Required<
  Pick<FooterConfig, "variant" | "theme" | "sections" | "social" | "navLinks" | "appBadges">
> {
  brand: NonNullable<FooterConfig["brand"]>
  newsletter: NonNullable<FooterConfig["newsletter"]>
  legal: NonNullable<FooterConfig["legal"]>
  cta: NonNullable<FooterConfig["cta"]>
  socialProof: NonNullable<FooterConfig["socialProof"]>
  className?: string
}

const DEFAULT_BRAND = { name: "Acme", href: "/" } as const

/**
 * Fill defaults and coerce unknown variant/theme strings so layouts always
 * receive a complete config object.
 */
export function normalizeFooterConfig(input: FooterConfig = {}): NormalizedFooterConfig {
  const variant = isFooterVariant(input.variant) ? input.variant : "large-01"
  const theme = isFooterTheme(input.theme) ? input.theme : "default"

  return {
    variant,
    theme,
    brand: {
      name: input.brand?.name?.trim() || DEFAULT_BRAND.name,
      href: input.brand?.href ?? DEFAULT_BRAND.href,
      logoSrc: input.brand?.logoSrc,
      logoAlt: input.brand?.logoAlt,
      tagline: input.brand?.tagline,
    },
    sections: Array.isArray(input.sections) ? input.sections : [],
    social: Array.isArray(input.social) ? input.social : [],
    navLinks: Array.isArray(input.navLinks) ? input.navLinks : [],
    appBadges: Array.isArray(input.appBadges) ? input.appBadges : [],
    newsletter: {
      enabled: input.newsletter?.enabled ?? false,
      heading: input.newsletter?.heading ?? "Stay up to date",
      description: input.newsletter?.description,
      placeholder: input.newsletter?.placeholder ?? "Enter your email",
      buttonLabel: input.newsletter?.buttonLabel ?? "Subscribe",
      onSubscribe: input.newsletter?.onSubscribe,
    },
    legal: {
      copyright: input.legal?.copyright ?? `© ${new Date().getFullYear()} ${input.brand?.name?.trim() || DEFAULT_BRAND.name}`,
      links: input.legal?.links ?? [],
    },
    cta: {
      enabled: input.cta?.enabled ?? false,
      heading: input.cta?.heading,
      description: input.cta?.description,
      primaryLabel: input.cta?.primaryLabel ?? "Get started",
      primaryHref: input.cta?.primaryHref ?? "#",
      secondaryLabel: input.cta?.secondaryLabel,
      secondaryHref: input.cta?.secondaryHref,
    },
    socialProof: {
      enabled: input.socialProof?.enabled ?? false,
      badge: input.socialProof?.badge,
      caption: input.socialProof?.caption,
      logos: input.socialProof?.logos ?? [],
    },
    className: input.className,
  }
}

/** Parse a JSON string or plain object into a normalized config. */
export function parseFooterConfig(raw: unknown): NormalizedFooterConfig {
  if (typeof raw === "string") {
    return normalizeFooterConfig(JSON.parse(raw) as FooterConfig)
  }
  if (raw && typeof raw === "object") {
    return normalizeFooterConfig(raw as FooterConfig)
  }
  return normalizeFooterConfig({})
}
