import { Apple, Play } from "lucide-react"

import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

export function AppBadges({
  className,
  heading = "Get the app",
}: {
  className?: string
  heading?: string | false
}) {
  const { config, brandTheme, renderLink } = useFooter()
  if (!config.appBadges.length) return null

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {heading ? (
        <h3
          className={cn(
            "text-sm font-semibold",
            brandTheme ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {heading}
        </h3>
      ) : null}
      <ul className="flex flex-wrap gap-3">
        {config.appBadges.map((badge) => {
          const label =
            badge.label ??
            (badge.store === "apple"
              ? "App Store"
              : badge.store === "google"
                ? "Google Play"
                : badge.store)
          const Icon = badge.store === "apple" ? Apple : Play
          return (
            <li key={`${badge.store}-${badge.href}`}>
              {renderLink({
                href: badge.href,
                external: true,
                className: cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  brandTheme
                    ? "border-primary-foreground/25 text-primary-foreground hover:bg-primary-foreground/10"
                    : "border-border bg-background text-foreground hover:bg-muted",
                ),
                children: (
                  <>
                    <Icon className="size-4" aria-hidden />
                    <span>{label}</span>
                  </>
                ),
              })}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
