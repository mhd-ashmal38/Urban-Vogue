import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Package } from 'lucide-react'
import { orderApi, type Order } from '@/services/orders'
import { useDeliveryOptions } from '@/hooks/useDeliveryOptions'
import { accountLinks } from '@/lib/accountLinks'
import { formatMoney } from '@/lib/format'
import {
  ORDER_FILTERS,
  STATUS_LABEL,
  STATUS_TONE,
  formatDate,
  itemCountLabel,
  matchesFilter,
  orderCode,
  orderItemImage,
  orderProgressNote,
  type OrderFilter,
} from '@/lib/order'
import { shopLinks } from '@/lib/shopLinks'
import { cn } from '@/lib/utils'
import { AccountHeading } from '@/components/layout/AccountLayout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusPill } from '@/components/ui/status-pill'

export default function MyOrders() {
  const delivery = useDeliveryOptions()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<OrderFilter>('all')

  useEffect(() => {
    let live = true
    orderApi
      .getUserOrders()
      .then((o) => live && setOrders(o))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [attempt])

  const shown = orders?.filter((o) => matchesFilter(o, filter)) ?? []

  return (
    <>
      <AccountHeading title="My orders" lead="Track, view and cancel your orders." />
      {failed ? (
        <Alert
          tone="error"
          title="We couldn't load your orders"
          action={
            <Button
              variant="outline"
              size="control-sm"
              onClick={() => {
                setFailed(false)
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      ) : !orders ? (
        <div aria-busy="true" aria-label="Loading your orders" className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-30 rounded-[20px]" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          className="rounded-[20px] py-18"
          icon={Package}
          title="No orders yet"
          description="When you place an order, you'll be able to track it here."
          action={
            <Link to={shopLinks.newIn} className={cn(buttonVariants({ size: 'control' }), 'px-6 no-underline')}>
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter orders">
            {ORDER_FILTERS.map((f) => (
              <Chip
                key={f.key}
                label={`${f.label} (${orders.filter((o) => matchesFilter(o, f.key)).length})`}
                selected={filter === f.key}
                onClick={() => setFilter(f.key)}
              />
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="m-0 rounded-[16px] bg-surface-50 px-6 py-10 text-center text-[15px] text-ink-600">
              No orders here. Try another filter.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {shown.map((order) => (
                <li key={order.id}>
                  <OrderRow order={order} note={orderProgressNote(order, delivery?.options)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  )
}

function Thumbs({ order, size }: { order: Order; size: 'md' | 'sm' }) {
  const shown = order.items.slice(0, 3)
  return (
    <div className="flex flex-none gap-2.5">
      {shown.map((item) => {
        const src = orderItemImage(item)
        return (
          <div
            key={item.id}
            className={cn('overflow-hidden rounded-[10px] bg-surface-100', size === 'md' ? 'h-20 w-16' : 'h-[70px] w-14')}
          >
            {src && <img src={src} alt="" className="size-full object-cover" />}
          </div>
        )
      })}
    </div>
  )
}

/** Desktop: thumbs · title + meta · total · "View order". Mobile: one tappable card. */
function OrderRow({ order, note }: { order: Order; note: string | null }) {
  const code = orderCode(order)
  const pill = <StatusPill tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</StatusPill>
  const meta = (short: boolean) =>
    [short ? formatDate(order.createdAt) : `Placed ${formatDate(order.createdAt)}`, !short && itemCountLabel(order), note]
      .filter(Boolean)
      .join(' · ')

  return (
    <>
      <article className="flex flex-wrap items-center gap-6 rounded-[16px] border border-border-200 px-6 py-5 max-md:hidden">
        <Thumbs order={order} size="md" />
        <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-base leading-[22px] font-bold">Order {code}</h2>
            {pill}
          </div>
          <span className="text-sm text-ink-600">{meta(false)}</span>
        </div>
        <span className="text-[17px] leading-6 font-bold">{formatMoney(order.total)}</span>
        <Link
          to={accountLinks.order(code)}
          className={cn(buttonVariants({ variant: 'outline', size: 'control' }), 'h-11 px-[18px] no-underline')}
          aria-label={`View order ${code}`}
        >
          View order
        </Link>
      </article>

      <Link
        to={accountLinks.order(code)}
        className="flex flex-col gap-3 rounded-[16px] border border-border-200 p-[18px] text-ink-900 no-underline md:hidden"
      >
        <div className="flex items-center justify-between">
          {pill}
          <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-[18px] text-ink-600" />
        </div>
        <Thumbs order={order} size="sm" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base leading-[22px] font-bold">Order {code}</span>
            <span className="text-[13px] leading-[18px] text-ink-600">{meta(true)}</span>
          </div>
          <span className="text-base leading-[22px] font-bold">{formatMoney(order.total)}</span>
        </div>
      </Link>
    </>
  )
}
