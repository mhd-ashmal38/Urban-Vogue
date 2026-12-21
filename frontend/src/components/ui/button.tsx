import * as React from "react"
import { type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "./button-variants"

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Swap the label for a spinner and `loadingText` (a present-tense verb, e.g. "Signing in…"). */
    loading?: boolean
    loadingText?: string
    /** Icon before the label. */
    iconLeft?: LucideIcon
    /** Icon after the label, e.g. ArrowRight on a forward action. */
    iconRight?: LucideIcon
  }

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  loadingText,
  iconLeft: IconLeft,
  iconRight: IconRight,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          />
          {loadingText ?? children}
        </>
      ) : (
        <>
          {IconLeft && <IconLeft aria-hidden="true" strokeWidth={1.75} />}
          {children}
          {IconRight && <IconRight aria-hidden="true" strokeWidth={1.75} />}
        </>
      )}
    </Comp>
  )
}

export { Button }
