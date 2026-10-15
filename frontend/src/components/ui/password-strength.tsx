import { useDeferredValue } from "react"
import { cn } from "@/lib/utils"
import { getPasswordStrength, type StrengthLevel } from "@/lib/password"

const segmentColor: Record<Exclude<StrengthLevel, 0>, string> = {
  1: "bg-error-600",
  2: "bg-warning-600",
  3: "bg-success-600",
  4: "bg-brand-600",
}

/**
 * Four-segment strength meter for new-password fields. Always paired with a
 * word so colour is never the only signal.
 */
function PasswordStrength({ password, id }: { password: string; id?: string }) {
  const deferred = useDeferredValue(password)
  const { level, label, tip } = getPasswordStrength(deferred)

  if (level === 0) return null

  return (
    <div className="flex flex-col gap-1.5">
      <div aria-hidden="true" className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1 rounded-full",
              segment <= level ? segmentColor[level] : "bg-border-200"
            )}
          />
        ))}
      </div>
      <p id={id} aria-live="polite" className="text-xs font-medium text-ink-600">
        Strength: <b className="font-semibold text-ink-900">{label}</b>
        {tip && ` · ${tip}`}
      </p>
    </div>
  )
}

export { PasswordStrength }
