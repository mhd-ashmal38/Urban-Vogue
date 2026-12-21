import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const tones = {
  warning: { bg: 'bg-warning-100', dot: 'bg-warning-600' },
  accent: { bg: 'bg-accent-100', dot: 'bg-accent-600' },
  success: { bg: 'bg-brand-100', dot: 'bg-success-600' },
  error: { bg: 'bg-error-100', dot: 'bg-error-600' },
  neutral: { bg: 'bg-surface-100', dot: 'bg-ink-600' },
} as const

type StatusTone = keyof typeof tones

/** 28px pill with a coloured dot: the dot and the word carry the state, never colour alone. */
function StatusPill({ tone = 'neutral', children, className }: { tone?: StatusTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 flex-none items-center gap-2 rounded-full px-3 text-[13px] leading-none font-semibold whitespace-nowrap text-ink-900',
        tones[tone].bg,
        className
      )}
    >
      <span aria-hidden="true" className={cn('size-2 rounded-full', tones[tone].dot)} />
      {children}
    </span>
  )
}

export { StatusPill }
export type { StatusTone }
