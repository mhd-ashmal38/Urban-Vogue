import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageHeadingProps {
  /** Small uppercase accent line above the title. */
  eyebrow?: string
  title: string
  /** Supporting paragraph under the title. */
  lead?: ReactNode
  /** Larger 32px mobile title instead of 30px. */
  largeOnMobile?: boolean
}

function PageHeading({ eyebrow, title, lead, largeOnMobile }: PageHeadingProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {eyebrow && <span className="text-overline font-bold uppercase text-accent-600">{eyebrow}</span>}
      <h1
        className={cn(
          'm-0 font-display font-semibold text-ink-900 md:text-auth-title',
          largeOnMobile ? 'text-auth-title-mobile-lg' : 'text-auth-title-mobile'
        )}
      >
        {title}
      </h1>
      {lead && <p className="m-0 text-lead text-ink-600">{lead}</p>}
    </div>
  )
}

export { PageHeading }
