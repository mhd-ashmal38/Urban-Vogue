import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TimelineStep {
  label: string
  detail?: string
  done?: boolean
  /** Reached, but went wrong (e.g. "Cancelled"): red dot with a cross. */
  failed?: boolean
}

interface ProgressTimelineProps {
  steps: TimelineStep[]
  /** Accessible name for the list. */
  label?: string
  /** Lay steps out in a row from md up (default), or always stacked. */
  orientation?: 'responsive' | 'vertical'
  className?: string
}

function Dot({ done, failed }: { done?: boolean; failed?: boolean }) {
  if (failed)
    return (
      <span className="grid size-7 flex-none place-items-center rounded-full bg-error-600 text-surface-0">
        <X aria-hidden="true" strokeWidth={2.5} className="size-3.5" />
      </span>
    )
  return done ? (
    <span className="grid size-7 flex-none place-items-center rounded-full bg-success-600 text-white">
      <Check aria-hidden="true" strokeWidth={2.5} className="size-3.5" />
    </span>
  ) : (
    <span className="box-border size-7 flex-none rounded-full border-[1.5px] border-border-control bg-surface-0" />
  )
}

/** Stepped progress: green ticks for reached steps, hollow dots for the rest. Row on desktop, column on mobile. */
function ProgressTimeline({ steps, label = 'Progress', orientation = 'responsive', className }: ProgressTimelineProps) {
  const row = orientation === 'responsive'
  return (
    <ol aria-label={label} className={cn('m-0 flex list-none flex-col p-0', row && 'md:flex-row md:gap-2', className)}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1
        const reached = (s?: TimelineStep) => Boolean(s?.done || s?.failed)
        const lineDone = reached(step) && reached(steps[i + 1])
        return (
          <li
            key={step.label}
            className={cn('relative flex gap-3.5 pb-5', row && 'md:min-w-0 md:flex-1 md:flex-col md:gap-2.5 md:pb-0')}
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-7 -bottom-1 left-[13px] w-0.5',
                  lineDone ? 'bg-success-600' : 'bg-border-200',
                  row && 'md:hidden'
                )}
              />
            )}
            <div className={cn('flex items-center gap-2', row && 'md:w-full')}>
              <Dot done={step.done} failed={step.failed} />
              {row && (
                <span
                  aria-hidden="true"
                  className={cn('hidden h-0.5 flex-1 md:block', last ? 'bg-transparent' : lineDone ? 'bg-success-600' : 'bg-border-200')}
                />
              )}
            </div>
            <div className={cn('flex flex-col', row && 'md:gap-2.5')}>
              <span className={cn('text-sm font-bold', reached(step) ? 'text-ink-900' : 'text-ink-600')}>
                {step.label}
                <span className="sr-only">{step.failed ? '' : step.done ? ' (done)' : ' (to do)'}</span>
              </span>
              {step.detail && <span className="text-[13px] leading-[18px] text-ink-600">{step.detail}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { ProgressTimeline }
export type { ProgressTimelineProps, TimelineStep }
