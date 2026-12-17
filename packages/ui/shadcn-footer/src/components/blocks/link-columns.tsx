import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

export function LinkColumns({
  className,
  columns,
  dense = false,
}: {
  className?: string
  /** Cap how many sections to render (left-to-right). */
  columns?: number
  dense?: boolean
}) {
  const { config, brandTheme, renderLink } = useFooter()
  const sections = columns ? config.sections.slice(0, columns) : config.sections
  if (!sections.length) return null

  return (
    <nav
      aria-label="Footer"
      className={cn(
        "grid gap-8",
        sections.length <= 2 && "grid-cols-2",
        sections.length === 3 && "grid-cols-2 sm:grid-cols-3",
        sections.length === 4 && "grid-cols-2 sm:grid-cols-4",
        sections.length === 5 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
        sections.length >= 6 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
        className,
      )}
    >
      {sections.map((section) => (
        <div key={section.title} className="flex flex-col gap-3">
          <h3
            className={cn(
              "text-sm font-semibold",
              brandTheme ? "text-primary-foreground" : "text-foreground",
            )}
          >
            {section.title}
          </h3>
          <ul className={cn("flex flex-col", dense ? "gap-2" : "gap-2.5")}>
            {section.links.map((link) => (
              <li key={`${section.title}-${link.label}`}>
                {renderLink({
                  href: link.href,
                  external: link.external,
                  className: cn(
                    "inline-flex items-center gap-1.5 text-sm transition-colors",
                    brandTheme
                      ? "text-primary-foreground/75 hover:text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  ),
                  children: (
                    <>
                      {link.label}
                      {link.badge ? (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                            brandTheme
                              ? "bg-primary-foreground/15 text-primary-foreground"
                              : "bg-primary/10 text-primary",
                          )}
                        >
                          {link.badge}
                        </span>
                      ) : null}
                    </>
                  ),
                })}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function NavRow({ className }: { className?: string }) {
  const { config, brandTheme, renderLink } = useFooter()
  const links =
    config.navLinks.length > 0
      ? config.navLinks
      : (config.sections[0]?.links.slice(0, 6) ?? [])

  if (!links.length) return null

  return (
    <nav
      aria-label="Footer"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-6 gap-y-2",
        className,
      )}
    >
      {links.map((link) => (
        <span key={link.label}>
          {renderLink({
            href: link.href,
            external: link.external,
            className: cn(
              "text-sm font-medium transition-colors",
              brandTheme
                ? "text-primary-foreground/80 hover:text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            ),
            children: link.label,
          })}
        </span>
      ))}
    </nav>
  )
}
