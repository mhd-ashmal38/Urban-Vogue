import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AuthHeadingProps {
  eyebrow: string
  title: string
  lead: ReactNode
  /** Log in uses the larger 32px mobile title; other steps use 30px. */
  largeOnMobile?: boolean
}

export default function AuthHeading({ eyebrow, title, lead, largeOnMobile }: AuthHeadingProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-overline font-bold uppercase text-accent-600">{eyebrow}</span>
      <h1
        className={cn(
          'm-0 font-display font-semibold text-ink-900 md:text-auth-title',
          largeOnMobile ? 'text-auth-title-mobile-lg' : 'text-auth-title-mobile'
        )}
      >
        {title}
      </h1>
      <p className="m-0 text-lead text-ink-600">{lead}</p>
    </div>
  )
}
