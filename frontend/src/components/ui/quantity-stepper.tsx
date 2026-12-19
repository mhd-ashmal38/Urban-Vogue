import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  /** Upper bound, e.g. stock; never above 10. */
  max?: number
  /** Item name for the button labels: "Decrease quantity of Penny loafer". */
  itemLabel?: string
  className?: string
}

const HARD_MAX = 10

/** 48px − n + control. Minus stops at `min`, plus at min(max, 10). */
function QuantityStepper({ value, onChange, min = 1, max = HARD_MAX, itemLabel, className }: QuantityStepperProps) {
  const upper = Math.min(max, HARD_MAX)
  const of = itemLabel ? ` of ${itemLabel}` : ""
  const btn =
    "grid h-full w-11 cursor-pointer place-items-center border-0 bg-transparent text-ink-900 disabled:cursor-not-allowed disabled:text-ink-500"

  return (
    <div
      role="group"
      aria-label={`Quantity${of}`}
      className={cn("inline-flex h-control-md w-fit items-center rounded-md border border-border-control", className)}
    >
      <button type="button" className={btn} aria-label={`Decrease quantity${of}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
      </button>
      <span aria-live="polite" className="min-w-7 text-center text-base leading-none font-semibold text-ink-900">
        {value}
      </span>
      <button type="button" className={btn} aria-label={`Increase quantity${of}`} disabled={value >= upper} onClick={() => onChange(value + 1)}>
        <Plus aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
      </button>
    </div>
  )
}

export { QuantityStepper }
export type { QuantityStepperProps }
