import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface RadioCardProps {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  children: ReactNode
  /** Right side, e.g. an "Edit" link or a price. Kept outside the label's click area. */
  aside?: ReactNode
  className?: string
}

/** Choice card: radio dot, content, optional right-hand slot. Selected: 2px brand border. */
function RadioCard({ name, value, checked, onChange, children, aside, className }: RadioCardProps) {
  return (
    <div
      className={cn(
        "relative flex items-start gap-3.5 rounded-md bg-surface-0 p-[18px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
        checked ? "border-2 border-brand-600" : "m-px border border-border-control",
        className
      )}
    >
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3.5">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={() => onChange(value)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "mt-px box-border size-5 flex-none rounded-full bg-surface-0",
            checked ? "border-[6px] border-brand-600" : "border-[1.5px] border-border-control"
          )}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">{children}</span>
      </label>
      {aside}
    </div>
  )
}

export { RadioCard }
