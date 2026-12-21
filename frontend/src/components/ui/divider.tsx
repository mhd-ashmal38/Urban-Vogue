import type { ReactNode } from "react"

/** Horizontal rule with an optional centred label, e.g. "or continue with". */
function Divider({ children }: { children?: ReactNode }) {
  return (
    <div role="separator" className="flex items-center gap-3 text-xs font-medium text-ink-600">
      <span className="h-px flex-1 bg-border-200" />
      {children}
      {children && <span className="h-px flex-1 bg-border-200" />}
    </div>
  )
}

export { Divider }
