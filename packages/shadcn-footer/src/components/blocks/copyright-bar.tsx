import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"
import { SocialIcons } from "./social-icons"

export function LegalLinks({ className }: { className?: string }) {
  const { config, brandTheme, renderLink } = useFooter()
  const links = config.legal.links ?? []
  if (!links.length) return null

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", className)}>
      {links.map((link) => (
        <li key={link.label}>
          {renderLink({
            href: link.href,
            external: link.external,
            className: cn(
              "text-sm transition-colors",
              brandTheme
                ? "text-primary-foreground/70 hover:text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            ),
            children: link.label,
          })}
        </li>
      ))}
    </ul>
  )
}

export function CopyrightBar({
  className,
  showSocial = false,
  showLegal = false,
  align = "between",
}: {
  className?: string
  showSocial?: boolean
  showLegal?: boolean
  align?: "between" | "center" | "start"
}) {
  const { config, brandTheme } = useFooter()

  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center",
        align === "between" && "sm:justify-between",
        align === "center" && "items-center text-center sm:justify-center",
        align === "start" && "sm:justify-start",
        brandTheme ? "border-primary-foreground/15" : "border-border",
        className,
      )}
    >
      <p
        className={cn(
          "text-sm",
          brandTheme ? "text-primary-foreground/70" : "text-muted-foreground",
        )}
      >
        {config.legal.copyright}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {showLegal ? <LegalLinks /> : null}
        {showSocial ? <SocialIcons /> : null}
      </div>
    </div>
  )
}
