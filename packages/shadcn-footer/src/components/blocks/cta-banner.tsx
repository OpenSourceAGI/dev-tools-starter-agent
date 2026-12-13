import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

export function CtaBanner({
  className,
  align = "between",
}: {
  className?: string
  align?: "between" | "center"
}) {
  const { config, brandTheme, renderLink } = useFooter()
  const { cta } = config
  if (cta.enabled === false) return null
  if (!cta.heading && !cta.description) return null

  return (
    <div
      className={cn(
        "flex flex-col gap-6 rounded-2xl border p-6 sm:p-8",
        align === "between" && "lg:flex-row lg:items-center lg:justify-between",
        align === "center" && "items-center text-center",
        brandTheme
          ? "border-primary-foreground/15 bg-primary-foreground/5"
          : "border-border bg-muted/40",
        className,
      )}
    >
      <div className="space-y-2">
        {cta.heading ? (
          <h2
            className={cn(
              "text-xl font-semibold tracking-tight sm:text-2xl",
              brandTheme ? "text-primary-foreground" : "text-foreground",
            )}
          >
            {cta.heading}
          </h2>
        ) : null}
        {cta.description ? (
          <p
            className={cn(
              "max-w-xl text-sm sm:text-base",
              brandTheme ? "text-primary-foreground/75" : "text-muted-foreground",
            )}
          >
            {cta.description}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {cta.secondaryLabel && cta.secondaryHref
          ? renderLink({
              href: cta.secondaryHref,
              className: cn(
                "inline-flex h-10 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors",
                brandTheme
                  ? "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                  : "border-border bg-background text-foreground hover:bg-muted",
              ),
              children: cta.secondaryLabel,
            })
          : null}
        {cta.primaryLabel && cta.primaryHref
          ? renderLink({
              href: cta.primaryHref,
              className: cn(
                "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors",
                brandTheme
                  ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90",
              ),
              children: cta.primaryLabel,
            })
          : null}
      </div>
    </div>
  )
}

export function SocialProofRow({ className }: { className?: string }) {
  const { config, brandTheme } = useFooter()
  const { socialProof } = config
  if (socialProof.enabled === false) return null
  if (!socialProof.badge && !socialProof.caption && !(socialProof.logos?.length)) {
    return null
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {(socialProof.badge || socialProof.caption) && (
        <div className="flex flex-wrap items-center gap-3">
          {socialProof.badge ? (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium",
                brandTheme
                  ? "bg-primary-foreground/15 text-primary-foreground"
                  : "bg-muted text-foreground",
              )}
            >
              {socialProof.badge}
            </span>
          ) : null}
          {socialProof.caption ? (
            <span
              className={cn(
                "text-sm",
                brandTheme ? "text-primary-foreground/70" : "text-muted-foreground",
              )}
            >
              {socialProof.caption}
            </span>
          ) : null}
        </div>
      )}
      {socialProof.logos?.length ? (
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {socialProof.logos.map((logo) => (
            <li
              key={logo.name}
              className={cn(
                "text-sm font-semibold tracking-tight",
                brandTheme ? "text-primary-foreground/60" : "text-muted-foreground",
              )}
            >
              {logo.src ? (
                <img src={logo.src} alt={logo.name} className="h-5 object-contain opacity-70" />
              ) : (
                logo.name
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
