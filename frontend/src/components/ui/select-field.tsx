import * as React from "react"
import { ChevronDown, CircleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { Label } from "./label"

type SelectFieldProps = React.ComponentProps<"select"> & {
  id: string
  label: string
  options: { value: string; label: string }[]
  hint?: React.ReactNode
  /** Says how to fix the problem. */
  error?: string
}

/** Labelled native select: 48px, 12px corners, 16px text, chevron on the right. */
function SelectField({ id, label, options, hint, error, className, ...props }: SelectFieldProps) {
  const hintId = `${id}-hint`
  const message = error ?? hint
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <Label htmlFor={id} className="mb-0">
        {label}
      </Label>
      <div className="relative flex items-center">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? hintId : undefined}
          className="h-control-md w-full cursor-pointer appearance-none rounded-md border border-border-control bg-surface-0 pr-10 pl-3.5 text-base text-ink-900 aria-invalid:border-error-600 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute right-3.5 size-[18px] text-ink-900" />
      </div>
      {message && (
        <p id={hintId} className={cn("m-0 flex items-center gap-1.5 text-xs font-medium", error ? "text-error-600" : "text-ink-600")}>
          {error && <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />}
          {message}
        </p>
      )}
    </div>
  )
}

export { SelectField }
export type { SelectFieldProps }
