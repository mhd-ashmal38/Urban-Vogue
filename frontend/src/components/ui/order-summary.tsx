import type { ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'

interface SummaryItem {
  key: string
  name: string
  /** "Bone · M" */
  detail?: string
  quantity: number
  /** Line total. */
  price: number | string
  image?: string | null
}

interface OrderSummaryProps {
  title?: string
  /** Right of the title, e.g. an "Edit bag" link. */
  action?: ReactNode
  /** Compact line items with a quantity bubble. */
  items?: SummaryItem[]
  subtotal: number | string
  /** 0 shows "Free" in green. */
  shipping: number | string
  total: number | string
  /** Under the totals: buttons, notes. */
  children?: ReactNode
  /** "Secure checkout · Encrypted payment" line at the bottom. */
  secureNote?: boolean
  className?: string
  /** Label for the region, read by screen readers. */
  label?: string
}

/** 28px surface-50 card: optional items, subtotal / shipping / total, then actions. */
function OrderSummary({
  title = 'Order summary',
  action,
  items,
  subtotal,
  shipping,
  total,
  children,
  secureNote = false,
  className,
  label = title,
}: OrderSummaryProps) {
  return (
    <aside
      aria-label={label}
      className={cn('flex flex-col gap-5 rounded-lg border border-border-200 bg-surface-50 p-7', className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="m-0 font-display text-2xl leading-[1.15] font-semibold tracking-[-0.01em]">{title}</h2>
        {action}
      </div>
      {items && items.length > 0 && (
        <>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3.5">
                <div className="relative flex-none">
                  <div className="h-20 w-16 overflow-hidden rounded-[10px] bg-surface-100">
                    {item.image && <img src={item.image} alt="" className="size-full object-cover" />}
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 h-5 min-w-5 rounded-full bg-ink-600 px-1.5 text-center text-[11px] leading-5 font-bold text-surface-0">
                    <span className="sr-only">Quantity </span>
                    {item.quantity}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-semibold">{item.name}</span>
                  {item.detail && <span className="text-[13px] leading-[18px] text-ink-600">{item.detail}</span>}
                </div>
                <span className="text-sm font-semibold">{formatMoney(item.price)}</span>
              </li>
            ))}
          </ul>
          <div className="h-px bg-border-200" />
        </>
      )}
      <SummaryTotals subtotal={subtotal} shipping={shipping} total={total} />
      {children}
      {secureNote && <SecureNote />}
    </aside>
  )
}

/** Subtotal, shipping ("Free" when 0) and a bold total. */
function SummaryTotals({
  subtotal,
  shipping,
  total,
  className,
}: Pick<OrderSummaryProps, 'subtotal' | 'shipping' | 'total' | 'className'>) {
  const free = Number(shipping) === 0
  return (
    <dl className={cn('m-0 flex flex-col gap-3 text-[15px] leading-[22px]', className)}>
      <div className="flex justify-between">
        <dt className="text-ink-600">Subtotal</dt>
        <dd className="m-0">{formatMoney(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-ink-600">Shipping</dt>
        <dd className={cn('m-0', free && 'font-semibold text-success-600')}>{free ? 'Free' : formatMoney(shipping)}</dd>
      </div>
      <div className="h-px bg-border-200" />
      <div className="flex items-baseline justify-between">
        <dt className="text-base font-bold">Total</dt>
        <dd className="m-0 text-[22px] leading-7 font-bold">{formatMoney(total)}</dd>
      </div>
    </dl>
  )
}

function SecureNote({ className }: { className?: string }) {
  return (
    <p className={cn('m-0 flex items-center justify-center gap-2 text-xs font-medium text-ink-600', className)}>
      <Lock aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
      Secure checkout · Encrypted payment
    </p>
  )
}

export { OrderSummary, SummaryTotals, SecureNote }
export type { OrderSummaryProps, SummaryItem }
