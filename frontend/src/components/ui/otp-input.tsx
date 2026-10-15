import * as React from "react"

type OTPInputProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  length?: number
  error?: string
  disabled?: boolean
  autoFocus?: boolean
}

/**
 * Single-digit cells for an emailed code. Auto-advances on input, steps back
 * on Backspace and accepts a full paste into any cell.
 */
function OTPInput({
  id,
  label,
  value,
  onChange,
  length = 6,
  error,
  disabled,
  autoFocus,
}: OTPInputProps) {
  const cells = React.useRef<(HTMLInputElement | null)[]>([])
  const labelId = `${id}-label`
  const errorId = `${id}-error`
  const digits = Array.from({ length }, (_, i) => value[i] ?? "")

  const focusCell = (index: number) => {
    cells.current[Math.max(0, Math.min(length - 1, index))]?.focus()
  }

  const fill = (from: number, input: string) => {
    const incoming = input.replace(/\D/g, "")
    if (!incoming) return
    const next = [...digits]
    incoming
      .slice(0, length - from)
      .split("")
      .forEach((digit, offset) => {
        next[from + offset] = digit
      })
    onChange(next.join("").slice(0, length))
    focusCell(from + incoming.length)
  }

  const handleChange = (index: number, raw: string) => {
    // A filled cell's digit is selected on focus, so `raw` is normally just the
    // new input. If the caret sat after the old digit instead, drop it.
    fill(index, digits[index] && raw.length > 1 ? raw.slice(1) : raw)
  }

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault()
      const next = [...digits]
      if (next[index]) {
        next[index] = ""
      } else if (index > 0) {
        next[index - 1] = ""
        focusCell(index - 1)
      }
      onChange(next.join(""))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      focusCell(index - 1)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      focusCell(index + 1)
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span id={labelId} className="text-sm font-semibold text-ink-900">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        className="grid grid-cols-6 gap-2"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              cells.current[index] = element
            }}
            id={index === 0 ? id : undefined}
            aria-label={`Digit ${index + 1}`}
            aria-invalid={error ? true : undefined}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={index === 0 ? length : 1}
            value={digit}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => {
              event.preventDefault()
              fill(index, event.clipboardData.getData("text"))
            }}
            onFocus={(event) => event.target.select()}
            className="h-14 w-full min-w-0 rounded-sm border border-border-control bg-surface-0 text-center text-otp font-semibold text-ink-900 outline-none focus:border-brand-600 focus:shadow-[0_0_0_3px_var(--brand-200)] focus-visible:outline-none aria-invalid:border-error-600 disabled:opacity-45"
          />
        ))}
      </div>
      {error && (
        <p id={errorId} className="text-xs font-medium text-error-600">
          {error}
        </p>
      )}
    </div>
  )
}

export { OTPInput }
