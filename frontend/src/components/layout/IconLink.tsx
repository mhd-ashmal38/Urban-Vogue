import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const base = 'relative grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-ink-900'

/** 44px icon target: a router link, or a button when `to` is omitted. */
export function IconLink({ to, label, children, className }: { to: string; label: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} aria-label={label} className={cn(base, className)}>
      {children}
    </Link>
  )
}

export function IconButton({ label, className, ...props }: ComponentProps<'button'> & { label: string }) {
  return <button type="button" aria-label={label} className={cn(base, className)} {...props} />
}

/** Accent count bubble on the bag icon. */
export function CountBubble({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <span
      aria-hidden="true"
      className="absolute top-1 right-0.5 box-border h-[18px] min-w-[18px] rounded-full bg-accent-500 px-[5px] text-center text-[11px] leading-[18px] font-bold text-white"
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
