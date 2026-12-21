import { cn } from "@/lib/utils"
import { swatchFor } from "@/lib/colours"

interface ColourPickerProps {
  /** Colour names, e.g. ["Black", "Bone"]. */
  colours: string[]
  value: string
  onChange: (colour: string) => void
  /** Group label; the chosen colour is appended: "Colour: Bone". */
  label?: string
  className?: string
}

/** 40px swatches; the chosen one gets a 2px gap and 2px ink ring. */
function ColourPicker({ colours, value, onChange, label = "Colour", className }: ColourPickerProps) {
  return (
    <fieldset className={cn("m-0 border-0 p-0", className)}>
      <legend className="mb-3 p-0 text-sm font-semibold text-ink-900">
        {label}: <span className="font-normal text-ink-600">{value}</span>
      </legend>
      <div className="flex flex-wrap gap-3">
        {colours.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            aria-pressed={c === value}
            onClick={() => onChange(c)}
            className="grid size-12 cursor-pointer place-items-center rounded-full border-2 border-transparent bg-transparent p-0 aria-pressed:border-ink-900"
          >
            <span
              aria-hidden="true"
              className="size-10 rounded-full shadow-[inset_0_0_0_1px_var(--border-control)]"
              style={{ backgroundColor: swatchFor(c) }}
            />
          </button>
        ))}
      </div>
    </fieldset>
  )
}

interface SizeOption {
  value: string
  /** Out of stock: disabled and struck through, still shown. */
  disabled?: boolean
}

interface SizePickerProps {
  sizes: SizeOption[]
  value: string | null
  onChange: (size: string) => void
  label?: string
  /** Right side of the label row, e.g. a "Size guide" link. */
  labelAction?: React.ReactNode
  /** Line under the grid, e.g. the stock note. */
  hint?: React.ReactNode
  className?: string
}

/** 48px size buttons: 3 across on mobile, 6 on desktop. */
function SizePicker({ sizes, value, onChange, label = "Size", labelAction, hint, className }: SizePickerProps) {
  return (
    <fieldset className={cn("m-0 flex flex-col gap-3 border-0 p-0", className)}>
      <div className="flex items-center justify-between">
        <legend className="float-left p-0 text-sm font-semibold text-ink-900">
          {label}
          {value && (
            <>
              : <span className="font-normal text-ink-600">{value}</span>
            </>
          )}
        </legend>
        {labelAction}
      </div>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {sizes.map((s) => (
          <button
            key={s.value}
            type="button"
            disabled={s.disabled}
            aria-pressed={s.value === value}
            aria-label={s.disabled ? `${s.value}, out of stock` : undefined}
            onClick={() => onChange(s.value)}
            className={cn(
              "h-control-md cursor-pointer rounded-md border border-border-control bg-surface-0 text-[15px] leading-none font-semibold text-ink-900",
              "aria-pressed:border-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-on-brand",
              "disabled:cursor-not-allowed disabled:text-ink-500 disabled:line-through"
            )}
          >
            {s.value}
          </button>
        ))}
      </div>
      {hint && <p className="m-0 text-sm">{hint}</p>}
    </fieldset>
  )
}

export { ColourPicker, SizePicker }
export type { ColourPickerProps, SizePickerProps, SizeOption }
