/**
 * Untitled UI–inspired footer layouts.
 * Recreated from public preview structure — not copied from proprietary source.
 */

import { AppBadges } from "../blocks/app-badges"
import { BrandMark } from "../blocks/brand"
import { CopyrightBar, LegalLinks } from "../blocks/copyright-bar"
import { CtaBanner, SocialProofRow } from "../blocks/cta-banner"
import { LinkColumns, NavRow } from "../blocks/link-columns"
import { Newsletter } from "../blocks/newsletter"
import { SocialIcons } from "../blocks/social-icons"
import { FooterShell } from "./shell"

/** large-01 — six link columns + copyright/social bar */
export function Large01() {
  return (
    <FooterShell>
      <LinkColumns />
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-02 — brand + tagline/badge aside, link columns, social */
export function Large02() {
  return (
    <FooterShell>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="space-y-4">
          <BrandMark showTagline />
          <SocialProofRow />
          <SocialIcons />
        </div>
        <LinkColumns columns={4} />
      </div>
      <CopyrightBar showLegal />
    </FooterShell>
  )
}

/** large-03 — link columns + app badges + copyright */
export function Large03() {
  return (
    <FooterShell>
      <div className="grid gap-10 lg:grid-cols-[1fr_auto]">
        <LinkColumns columns={5} />
        <AppBadges />
      </div>
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-04 — brand row + multi-column links */
export function Large04() {
  return (
    <FooterShell>
      <BrandMark showTagline className="max-w-xl" />
      <LinkColumns />
      <CopyrightBar showSocial showLegal />
    </FooterShell>
  )
}

/** large-05 — newsletter + social proof, then mega columns */
export function Large05() {
  return (
    <FooterShell>
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
        <Newsletter />
        <SocialProofRow className="lg:justify-self-end" />
      </div>
      <LinkColumns />
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-06 — newsletter, brand/badge, five columns */
export function Large06() {
  return (
    <FooterShell>
      <Newsletter align="center" className="mx-auto max-w-lg" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,16rem)_1fr]">
        <div className="space-y-4">
          <BrandMark showTagline />
          <SocialProofRow />
        </div>
        <LinkColumns columns={5} />
      </div>
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-07 — brand/tagline, horizontal nav, app badges */
export function Large07() {
  return (
    <FooterShell>
      <div className="flex flex-col items-center gap-8 text-center">
        <BrandMark showTagline className="items-center" />
        <NavRow />
        <AppBadges heading={false} className="items-center" />
      </div>
      <CopyrightBar align="center" showSocial />
    </FooterShell>
  )
}

/** large-08 — nav row, newsletter strip, copyright + legal */
export function Large08() {
  return (
    <FooterShell>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <BrandMark size="sm" />
        <NavRow className="justify-start lg:justify-center" />
        <Newsletter compact className="max-w-sm" />
      </div>
      <CopyrightBar showLegal />
    </FooterShell>
  )
}

/** large-09 — CTA banner over mega columns */
export function Large09() {
  return (
    <FooterShell>
      <CtaBanner />
      <LinkColumns />
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-10 — CTA + brand/tagline + columns */
export function Large10() {
  return (
    <FooterShell>
      <CtaBanner />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,16rem)_1fr]">
        <BrandMark showTagline />
        <LinkColumns columns={5} />
      </div>
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-11 — centered CTA + brand */
export function Large11() {
  return (
    <FooterShell narrow>
      <CtaBanner align="center" />
      <div className="flex flex-col items-center gap-6 text-center">
        <BrandMark showTagline className="items-center" />
        <NavRow />
      </div>
      <CopyrightBar align="center" showLegal />
    </FooterShell>
  )
}

/** large-12 — social-first: brand, social, columns */
export function Large12() {
  return (
    <FooterShell>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <BrandMark showTagline />
        <SocialIcons />
      </div>
      <LinkColumns columns={4} />
      <CopyrightBar showLegal />
    </FooterShell>
  )
}

/** large-13 — newsletter left, columns right */
export function Large13() {
  return (
    <FooterShell>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="space-y-6">
          <BrandMark />
          <Newsletter />
        </div>
        <LinkColumns columns={4} />
      </div>
      <CopyrightBar showSocial showLegal />
    </FooterShell>
  )
}

/** large-14 — three columns + side promo card */
export function Large14() {
  return (
    <FooterShell>
      <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,18rem)]">
        <LinkColumns columns={3} />
        <CtaBanner align="center" className="h-fit" />
      </div>
      <CopyrightBar showSocial />
    </FooterShell>
  )
}

/** large-15 — app badges + newsletter + columns */
export function Large15() {
  return (
    <FooterShell>
      <div className="grid gap-8 md:grid-cols-2">
        <AppBadges />
        <Newsletter />
      </div>
      <LinkColumns columns={4} />
      <CopyrightBar showLegal />
    </FooterShell>
  )
}

/** large-16 — stacked: brand, columns, newsletter, bar */
export function Large16() {
  return (
    <FooterShell>
      <BrandMark size="lg" showTagline className="max-w-2xl" />
      <LinkColumns />
      <Newsletter align="center" className="mx-auto border-t border-border/60 pt-8 dark:border-white/10" />
      <CopyrightBar showSocial showLegal />
    </FooterShell>
  )
}

/** small-01 — horizontal links + copyright */
export function Small01() {
  return (
    <FooterShell>
      <NavRow />
      <CopyrightBar align="center" />
    </FooterShell>
  )
}

/** small-02 — copyright only (minimal) */
export function Small02() {
  return (
    <FooterShell>
      <CopyrightBar align="center" className="border-0 pt-0" />
    </FooterShell>
  )
}

/** small-03 — centered brand + copyright */
export function Small03() {
  return (
    <FooterShell>
      <div className="flex flex-col items-center gap-4 text-center">
        <BrandMark size="sm" className="items-center" />
        <CopyrightBar align="center" className="w-full border-0 pt-0" />
      </div>
    </FooterShell>
  )
}

/** small-04 — brand, links, social, copyright */
export function Small04() {
  return (
    <FooterShell>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <BrandMark size="sm" />
        <NavRow className="justify-start sm:justify-center" />
        <SocialIcons />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CopyrightBar className="border-0 pt-0" align="start" />
        <LegalLinks />
      </div>
    </FooterShell>
  )
}
