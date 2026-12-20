import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Bordered recap row: small caps label, one line of detail, "Change" link. */
export function InfoCard({ label, children, changeTo }: { label: string; children: ReactNode; changeTo?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border border-border-200 px-5 py-[18px]">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-ink-600 uppercase">{label}</span>
        <span className="text-[15px] leading-[22px] text-ink-900">{children}</span>
      </div>
      {changeTo && (
        <Link
          to={changeTo}
          className="flex-none text-sm font-semibold text-accent-600 no-underline hover:underline"
          aria-label={`Change ${label.toLowerCase()}`}
        >
          Change
        </Link>
      )}
    </div>
  )
}
