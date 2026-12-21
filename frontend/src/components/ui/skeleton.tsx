import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Placeholder shape: surface-100 with a slow 1.4s pulse, still when reduced motion is on. */
function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-full bg-surface-100 animate-[skeleton-pulse_1.4s_ease-in-out_infinite] motion-reduce:animate-none',
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
