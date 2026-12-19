import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

type CheckboxProps = Omit<React.ComponentProps<"input">, "type"> & {
  id: string
  /** The whole label is the hit area; links inside it use the accent colour. */
  label: React.ReactNode
  /** Right-aligned extra, e.g. a result count. */
  trailing?: React.ReactNode
  error?: string
}

/**
 * 20px square checkbox. A native input keeps keyboard and form behaviour;
 * the visible box is drawn from its :checked and :focus-visible state.
 */
function Checkbox({ id, label, trailing, error, className, ...props }: CheckboxProps) {
  const errorId = `${id}-error`

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink-900 -my-3 [&_a]:font-semibold [&_a]:text-accent-600 [&_a]:no-underline"
      >
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className="grid size-5 shrink-0 place-items-center rounded-sm border-[1.5px] border-border-control bg-surface-0 text-transparent peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-on-brand peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring peer-aria-invalid:border-error-600"
        >
          <Check strokeWidth={1.75} className="size-4" />
        </span>
        <span className={trailing != null ? "flex-1" : undefined}>{label}</span>
        {trailing != null && <span className="text-[13px] text-ink-600">{trailing}</span>}
      </label>
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-error-600">
          {error}
        </p>
      )}
    </div>
  )
}

export { Checkbox }
