import { useState, type FormEvent } from "react"

import { cn } from "../../lib/utils"
import { useFooter } from "../footer-context"

export function Newsletter({
  className,
  align = "start",
  compact = false,
}: {
  className?: string
  align?: "start" | "center"
  compact?: boolean
}) {
  const { config, brandTheme } = useFooter()
  const { newsletter } = config
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "done">("idle")

  if (newsletter.enabled === false) return null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await newsletter.onSubscribe?.(email)
    setStatus("done")
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {!compact ? (
        <div className="space-y-1">
          {newsletter.heading ? (
            <h3
              className={cn(
                "text-lg font-semibold tracking-tight",
                brandTheme ? "text-primary-foreground" : "text-foreground",
              )}
            >
              {newsletter.heading}
            </h3>
          ) : null}
          {newsletter.description ? (
            <p
              className={cn(
                "text-sm",
                brandTheme ? "text-primary-foreground/75" : "text-muted-foreground",
              )}
            >
              {newsletter.description}
            </p>
          ) : null}
        </div>
      ) : newsletter.heading ? (
        <p
          className={cn(
            "text-sm font-medium",
            brandTheme ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {newsletter.heading}
        </p>
      ) : null}

      <form
        onSubmit={onSubmit}
        className={cn(
          "flex w-full max-w-md flex-col gap-2 sm:flex-row",
          align === "center" && "mx-auto",
        )}
      >
        <label className="sr-only" htmlFor="shadcn-footer-email">
          Email
        </label>
        <input
          id="shadcn-footer-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={newsletter.placeholder}
          className={cn(
            "h-10 flex-1 rounded-lg border px-3 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring",
            brandTheme
              ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50"
              : "border-input bg-background text-foreground placeholder:text-muted-foreground",
          )}
        />
        <button
          type="submit"
          className={cn(
            "inline-flex h-10 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors",
            brandTheme
              ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {status === "done" ? "Subscribed" : newsletter.buttonLabel}
        </button>
      </form>
    </div>
  )
}
