import type { JSX } from "react"

import type { FooterVariant } from "../../lib/types"
import {
  Large01,
  Large02,
  Large03,
  Large04,
  Large05,
  Large06,
  Large07,
  Large08,
  Large09,
  Large10,
  Large11,
  Large12,
  Large13,
  Large14,
  Large15,
  Large16,
  Small01,
  Small02,
  Small03,
  Small04,
} from "./variants"

export const LAYOUT_BY_VARIANT: Record<FooterVariant, () => JSX.Element> = {
  "large-01": Large01,
  "large-02": Large02,
  "large-03": Large03,
  "large-04": Large04,
  "large-05": Large05,
  "large-06": Large06,
  "large-07": Large07,
  "large-08": Large08,
  "large-09": Large09,
  "large-10": Large10,
  "large-11": Large11,
  "large-12": Large12,
  "large-13": Large13,
  "large-14": Large14,
  "large-15": Large15,
  "large-16": Large16,
  "small-01": Small01,
  "small-02": Small02,
  "small-03": Small03,
  "small-04": Small04,
}

export * from "./variants"
export { FooterShell } from "./shell"
