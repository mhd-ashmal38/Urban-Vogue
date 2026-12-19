import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const variants = {
  /** New, Sale */
  accent: "bg-accent-500 text-white",
  /** Members, Exclusive */
  ink: "bg-brand-600 text-on-brand",
  /** Stock notes on images, e.g. "Only 2 left" */
  soft: "bg-surface-0 text-ink-900 shadow-[inset_0_0_0_1px_var(--border-200)]",
}

type BadgeProps = ComponentProps<"span"> & { variant?: keyof typeof variants }

/** Short uppercase label (1–3 words). Never a button. */
function Badge({ variant = "accent", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-sm px-2.5 text-[11px] leading-none font-bold tracking-[0.06em] uppercase",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
export type { BadgeProps }
