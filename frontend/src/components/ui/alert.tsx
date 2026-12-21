import * as React from "react"
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

type AlertTone = "success" | "error" | "warning"

const tones: Record<AlertTone, { ground: string; icon: string; Icon: typeof CircleCheck }> = {
  success: { ground: "bg-brand-100", icon: "text-success-600", Icon: CircleCheck },
  error: { ground: "bg-error-100", icon: "text-error-600", Icon: CircleAlert },
  warning: { ground: "bg-warning-100", icon: "text-warning-600", Icon: TriangleAlert },
}

type AlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  tone: AlertTone
  /** What happened, in a few words. */
  title: React.ReactNode
  /** What to do next. */
  children?: React.ReactNode
  /** Optional control under the message, such as a "Try again" button. */
  action?: React.ReactNode
}

/**
 * Inline banner at the top of a form reporting the result of a submit.
 * Errors are announced with role="alert", success and warnings with role="status".
 */
function Alert({ tone, title, children, action, className, ...props }: AlertProps) {
  const { ground, icon, Icon } = tones[tone]

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-md px-4 py-3.5 text-sm text-ink-900", ground, className)}
      {...props}
    >
      <Icon aria-hidden="true" strokeWidth={1.75} className={cn("size-5 shrink-0", icon)} />
      <div>
        <strong className="block font-semibold">{title}</strong>
        {children}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}

export { Alert }
