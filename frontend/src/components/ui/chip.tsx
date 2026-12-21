import type { ComponentProps } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

type ChipProps = Omit<ComponentProps<"button">, "children"> & {
  label: string
  /** Choice chip: toggled state, exposed as aria-pressed. */
  selected?: boolean
  /** Removable chip: shows × and the whole chip removes it. */
  onRemove?: () => void
}

/**
 * 36px pill. Choice chips toggle (`selected`); removable chips show applied
 * filters and read "Remove filter: <label>" to screen readers.
 */
function Chip({ label, selected, onRemove, className, onClick, ...props }: ChipProps) {
  const removable = Boolean(onRemove)
  return (
    <button
      type="button"
      aria-pressed={removable ? undefined : Boolean(selected)}
      aria-label={removable ? `Remove filter: ${label}` : undefined}
      onClick={removable ? onRemove : onClick}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-control bg-surface-0 px-3.5 text-sm leading-none font-medium text-ink-900",
        "aria-pressed:border-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-on-brand",
        className
      )}
      {...props}
    >
      {label}
      {removable && <X aria-hidden="true" strokeWidth={1.75} className="size-3.5" />}
    </button>
  )
}

export { Chip }
export type { ChipProps }
