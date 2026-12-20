import * as React from "react"
import { CircleAlert, Eye, EyeOff, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "./input"
import { Label } from "./label"

type HintTone = "default" | "error" | "success"

type TextFieldProps = Omit<React.ComponentProps<"input">, "size"> & {
  id: string
  label: string
  /** Outline icon shown inside the control (lucide). */
  icon?: LucideIcon
  /** Help text under the control. Replaced by `error` when present. */
  hint?: React.ReactNode
  hintTone?: Exclude<HintTone, "error">
  /** Error text: says how to fix the problem, e.g. "Enter a valid email, like name@example.com." */
  error?: string
  /** Trailing link in the label row (only "Forgot?" on the login password field). */
  labelAction?: React.ReactNode
  /** Adds a grey "(optional)" after the label. */
  optional?: boolean
  /** Password fields get a show/hide button unless this is false (e.g. card security codes). */
  revealToggle?: boolean
}

const hintToneClass: Record<HintTone, string> = {
  default: "text-ink-600",
  error: "text-error-600",
  success: "text-success-600",
}

/**
 * Labelled single-line input with an optional leading icon, hint and error.
 * Password fields get a show/hide toggle automatically.
 */
function TextField({
  id,
  label,
  icon: Icon,
  hint,
  hintTone = "default",
  error,
  labelAction,
  optional,
  revealToggle = true,
  type = "text",
  className,
  ...inputProps
}: TextFieldProps) {
  const [revealed, setRevealed] = React.useState(false)
  const isPassword = type === "password" && revealToggle
  const hintId = `${id}-hint`
  const message = error ?? hint
  const tone: HintTone = error ? "error" : hintTone

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id} className="mb-0">
          {label}
          {optional && <span className="font-normal text-ink-600"> (optional)</span>}
        </Label>
        {labelAction}
      </div>
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            aria-hidden="true"
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3.5 size-[18px] text-ink-500"
          />
        )}
        <Input
          id={id}
          type={isPassword && revealed ? "text" : type}
          size="control"
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? hintId : undefined}
          className={cn(Icon && "pl-11", isPassword && "pr-12")}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            aria-controls={id}
            className="absolute right-1.5 grid size-9 cursor-pointer place-items-center rounded-lg text-ink-500 hover:bg-surface-100 hover:text-ink-900"
          >
            {revealed ? (
              <EyeOff aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            ) : (
              <Eye aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            )}
          </button>
        )}
      </div>
      {message && (
        <p
          id={hintId}
          className={cn("flex items-center gap-1.5 text-xs font-medium", hintToneClass[tone])}
        >
          {error && (
            <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
          )}
          {message}
        </p>
      )}
    </div>
  )
}

export { TextField }
