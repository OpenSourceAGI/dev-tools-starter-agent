import { useState } from "react"

import { Footer } from "../components/footer"
import {
  FOOTER_THEMES,
  FOOTER_VARIANTS,
  type FooterTheme,
  type FooterVariant,
} from "../lib/types"
import { cn } from "../lib/utils"
import { withVariant } from "./mock-config"

export interface FooterDemoProps {
  initialVariant?: FooterVariant
  initialTheme?: FooterTheme
  className?: string
}

/**
 * Interactive playground: pick any layout variant and default/brand theme.
 */
export function FooterDemo({
  initialVariant = "large-01",
  initialTheme = "default",
  className,
}: FooterDemoProps) {
  const [variant, setVariant] = useState<FooterVariant>(initialVariant)
  const [theme, setTheme] = useState<FooterTheme>(initialTheme)

  return (
    <div className={cn("flex min-h-screen flex-col bg-background text-foreground", className)}>
      <header className="border-b border-border px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">shadcn-footer</p>
            <h1 className="text-2xl font-semibold tracking-tight">Footer playground</h1>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Variant</span>
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value as FooterVariant)}
                className="h-9 rounded-lg border border-input bg-background px-3"
              >
                {FOOTER_VARIANTS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Theme</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as FooterTheme)}
                className="h-9 rounded-lg border border-input bg-background px-3"
              >
                {FOOTER_THEMES.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col justify-end">
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            Page content
          </div>
        </div>
        <Footer config={withVariant(variant, theme)} />
      </main>
    </div>
  )
}
