import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

/** Shared outer shell: padding, max-width, brand/default surface. */
export function FooterShell({
  children,
  className,
  narrow = false,
}: {
  children: React.ReactNode
  className?: string
  narrow?: boolean
}) {
  const { brandTheme, config } = useFooter()

  return (
    <footer
      data-footer-variant={config.variant}
      data-footer-theme={config.theme}
      className={cn(
        "w-full border-t",
        brandTheme
          ? "border-primary/80 bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8",
          narrow ? "max-w-3xl" : "max-w-7xl",
        )}
      >
        {children}
      </div>
    </footer>
  )
}
