import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

export function BrandMark({
  className,
  showTagline = false,
  size = "md",
}: {
  className?: string
  showTagline?: boolean
  size?: "sm" | "md" | "lg"
}) {
  const { config, brandTheme, renderLink } = useFooter()
  const { brand } = config
  const href = brand.href ?? "/"

  const mark = (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-semibold tracking-tight",
        size === "sm" && "text-sm",
        size === "md" && "text-base",
        size === "lg" && "text-lg",
        brandTheme ? "text-primary-foreground" : "text-foreground",
      )}
    >
      {brand.logoSrc ? (
        <img
          src={brand.logoSrc}
          alt={brand.logoAlt ?? brand.name}
          className={cn("object-contain", size === "sm" ? "h-6" : size === "lg" ? "h-9" : "h-7")}
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-lg text-sm font-bold",
            brandTheme
              ? "bg-primary-foreground/15 text-primary-foreground"
              : "bg-primary text-primary-foreground",
          )}
        >
          {brand.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <span>{brand.name}</span>
    </span>
  )

  return (
    <div className={cn("flex max-w-sm flex-col gap-3", className)}>
      {renderLink({ href, children: mark, className: "w-fit" })}
      {showTagline && brand.tagline ? (
        <p
          className={cn(
            "text-sm leading-relaxed",
            brandTheme ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          {brand.tagline}
        </p>
      ) : null}
    </div>
  )
}
