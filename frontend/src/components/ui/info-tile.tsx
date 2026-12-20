import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InfoTileProps {
  icon?: LucideIcon
  /** Small caps heading, e.g. "Delivering to". */
  label: string
  /** One string per line, or any content. */
  lines?: string[]
  children?: ReactNode
  className?: string
}

/** Tinted fact tile: icon + small caps label, then a few lines of detail. */
function InfoTile({ icon: Icon, label, lines, children, className }: InfoTileProps) {
  return (
    <div className={cn('flex flex-col gap-1.5 rounded-md bg-surface-50 p-[18px]', className)}>
      <span className="flex items-center gap-2 text-[11px] leading-4 font-bold tracking-[0.08em] text-ink-600 uppercase">
        {Icon && <Icon aria-hidden="true" strokeWidth={1.75} className="size-3.5" />}
        {label}
      </span>
      <span className="text-sm leading-[21px] text-ink-900">
        {lines?.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
        {children}
      </span>
    </div>
  )
}

export { InfoTile }
export type { InfoTileProps }
