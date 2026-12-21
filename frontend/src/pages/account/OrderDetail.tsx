import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CreditCard, ExternalLink, MapPin, Truck } from 'lucide-react'
import { isAxiosError } from 'axios'
import { orderApi, type Order } from '@/services/orders'
import { useCartStore } from '@/store/cartStore'
import { useDeliveryOptions } from '@/hooks/useDeliveryOptions'
import { accountLinks } from '@/lib/accountLinks'
import { formatMoney } from '@/lib/format'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import {
  STATUS_LABEL,
  STATUS_TONE,
  arrivesBy,
  deliveryLine,
  deliveryWindow,
  formatDate,
  formatShortDateTime,
  itemCountLabel,
  orderAddressLines,
  orderCode,
  orderItemDetail,
  orderItemImage,
  paymentLine,
  isCashOnDelivery,
} from '@/lib/order'
import { CARRIER_TRACKING, REFUND_DAYS } from '@/lib/storeInfo'
import { cn } from '@/lib/utils'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { InfoTile } from '@/components/ui/info-tile'
import { OrderSummary } from '@/components/ui/order-summary'
import { ProgressTimeline, type TimelineStep } from '@/components/ui/progress-timeline'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusPill } from '@/components/ui/status-pill'

const inlineLink = 'font-semibold text-accent-600 underline underline-offset-2'

export default function OrderDetail() {
  const { id = '' } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [prevKey, setPrevKey] = useState(`${id}:${attempt}`)

  if (prevKey !== `${id}:${attempt}`) {
    setPrevKey(`${id}:${attempt}`)
    setState('loading')
  }

  useEffect(() => {
    let live = true
    orderApi
      .getOrderById(id)
      .then((o) => {
        if (!live) return
        setOrder(o)
        setState('ready')
      })
      .catch((err) => {
        if (!live) return
        const status = isAxiosError(err) ? err.response?.status : undefined
        setState(status === 404 || status === 403 ? 'missing' : 'failed')
      })
    return () => {
      live = false
    }
  }, [id, attempt])

  return (
    <>
      <Link
        to={accountLinks.orders}
        className="flex items-center gap-2 self-start text-sm font-semibold text-ink-900 no-underline hover:underline max-md:hidden"
      >
        <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-4" />
        All orders
      </Link>
      {state === 'failed' ? (
        <Alert
          tone="error"
          title="We couldn't load this order"
          action={
            <Button variant="outline" size="control-sm" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      ) : state === 'missing' ? (
        <EmptyState
          title="We can't find that order"
          description="Check the order number, or find it in your list of orders."
          action={
            <Link to={accountLinks.orders} className={cn(buttonVariants({ size: 'control' }), 'px-6 no-underline')}>
              View my orders
            </Link>
          }
        />
      ) : state === 'loading' || !order ? (
        <div aria-busy="true" aria-label="Loading your order" className="flex flex-col gap-7">
          <Skeleton className="h-12 w-[60%]" />
          <Skeleton className="h-5 w-[40%]" />
          <Skeleton className="h-[200px] rounded-[20px]" />
          <Skeleton className="h-[260px] rounded-[20px]" />
        </div>
      ) : (
        <OrderView order={order} onChange={setOrder} />
      )}
    </>
  )
}

function OrderView({ order, onChange }: { order: Order; onChange: (o: Order) => void }) {
  const delivery = useDeliveryOptions()
  const navigate = useNavigate()
  const addItem = useCartStore((s) => s.addItem)
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState(false)

  const code = orderCode(order)
  const option = delivery?.options.find((o) => o.method === order.deliveryMethod)
  const status = order.status
  const tracking = order.trackingNumber
    ? {
        title: `${order.carrier ? `${order.carrier} · ` : ''}Tracking ${order.trackingNumber}`,
        url: CARRIER_TRACKING[order.carrier?.toLowerCase() ?? '']?.(order.trackingNumber),
      }
    : null

  const steps: TimelineStep[] =
    status === 'CANCELLED'
      ? [
          { label: 'Order placed', detail: formatShortDateTime(order.createdAt), done: true },
          {
            label: 'Cancelled',
            detail: order.cancelledAt ? `${formatShortDateTime(order.cancelledAt)} · refund started` : 'Refund started',
            failed: true,
          },
        ]
      : [
          { label: 'Order placed', detail: formatShortDateTime(order.createdAt), done: true },
          {
            label: 'Processing',
            detail: order.processingAt && status !== 'PROCESSING' ? formatShortDateTime(order.processingAt) : 'Packing your order',
            done: status !== 'PENDING',
          },
          {
            label: 'Shipped',
            detail: order.shippedAt
              ? `${order.carrier ? `${order.carrier} · ` : ''}${status === 'SHIPPED' ? 'in transit' : formatShortDateTime(order.shippedAt)}`
              : 'Tracking link by email',
            done: status === 'SHIPPED' || status === 'DELIVERED',
          },
          {
            label: 'Delivered',
            detail: order.deliveredAt
              ? formatShortDateTime(order.deliveredAt)
              : option
                ? `Est. ${deliveryWindow(order.createdAt, option)}`
                : undefined,
            done: status === 'DELIVERED',
          },
        ]

  const headerNote =
    status === 'DELIVERED' && order.deliveredAt ? (
      <span className="text-sm font-semibold text-success-600">Delivered {formatDate(order.deliveredAt).replace(/ \d{4}$/, '')}</span>
    ) : status === 'SHIPPED' && option ? (
      <span className="text-sm font-semibold text-accent-600">Arrives by {arrivesBy(order.createdAt, option)}</span>
    ) : (status === 'PENDING' || status === 'PROCESSING') && option ? (
      <span className="text-sm font-medium text-ink-600">
        Arrives in {option.minDays}–{option.maxDays} business days
      </span>
    ) : null

  const cancel = async () => {
    setCancelling(true)
    setCancelError(null)
    try {
      onChange(await orderApi.cancelOrder(order.id))
      setConfirming(false)
    } catch (err) {
      const conflict = isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 409)
      setCancelError(
        conflict
          ? "We've started packing this order, so it can't be cancelled now. You can return it once it arrives."
          : "We couldn't cancel your order. Check your connection and try again."
      )
    } finally {
      setCancelling(false)
    }
  }

  const buyAgain = async () => {
    setBuying(true)
    setBuyError(false)
    try {
      for (const item of order.items) {
        await addItem({
          productId: item.productId,
          name: item.product.name,
          price: Number(item.product.price),
          quantity: item.quantity,
          size: item.size ?? undefined,
          color: item.color ?? undefined,
          image: orderItemImage(item),
        })
      }
      navigate('/cart')
    } catch {
      setBuyError(true)
      setBuying(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3.5">
          <h1 className="m-0 font-display text-[44px] leading-[1.05] font-semibold tracking-[-0.02em] max-md:text-[30px]">
            Order {code}
          </h1>
          <StatusPill tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</StatusPill>
        </div>
        <span className="text-[15px] leading-[22px] text-ink-600">
          Placed {formatDate(order.createdAt)} · {itemCountLabel(order)} · {formatMoney(order.total)}
        </span>
      </div>

      <section className="flex flex-col gap-5 rounded-[20px] border border-border-200 bg-surface-0 p-7 max-md:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="m-0 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.01em]">Where's my order?</h2>
          {headerNote}
        </div>
        <ProgressTimeline label="Order progress" steps={steps} />
        {tracking && (status === 'SHIPPED' || status === 'DELIVERED') && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-50 p-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{tracking.title}</span>
              <span className="text-[13px] leading-[18px] text-ink-600">
                {status === 'DELIVERED' && order.deliveredAt
                  ? `Delivered ${formatDate(order.deliveredAt).replace(/ \d{4}$/, '')}`
                  : order.shippedAt
                    ? `Shipped ${formatShortDateTime(order.shippedAt)}`
                    : 'In transit'}
              </span>
            </div>
            {tracking.url && (
              <a
                href={tracking.url}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: 'outline', size: 'control' }), 'h-11 px-4 no-underline')}
              >
                Track package
                <ExternalLink aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
        {status === 'CANCELLED' && !isCashOnDelivery(order) && (
          <Alert tone="success" title="Your refund is on its way">
            {formatMoney(order.total)} back to {paymentLine(order)}. Banks usually take {REFUND_DAYS.min}–{REFUND_DAYS.max}{' '}
            business days to show it.
          </Alert>
        )}
      </section>

      {status === 'PENDING' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-border-200 px-5 py-[18px]">
          <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
            <span className="text-[15px] leading-[22px] font-bold">Changed your mind?</span>
            <span className="text-sm text-ink-600">
              You can cancel until we start packing it. After that, you can return it once it arrives.
            </span>
          </div>
          <Button variant="outline" size="control" className="px-6 max-md:w-full" onClick={() => setConfirming(true)}>
            Cancel order
          </Button>
        </div>
      )}

      {(status === 'DELIVERED' || status === 'CANCELLED') && (
        <div className="flex flex-col gap-3">
          {buyError && (
            <Alert tone="error" title="We couldn't add these to your bag">
              Some pieces may be sold out. Check your connection and try again.
            </Alert>
          )}
          <div className="flex flex-wrap gap-3">
            <Button size="control" className="px-6 max-md:w-full" onClick={buyAgain} loading={buying} loadingText="Adding to bag…">
              Buy again
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-8">
        <div className="min-w-0 flex-[999_1_360px]">
          <h2 className="m-0 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.01em]">Items</h2>
          <ul className="m-0 list-none p-0">
            {order.items.map((item) => {
              const src = orderItemImage(item)
              return (
                <li key={item.id} className="flex items-center gap-4 border-b border-border-200 py-4">
                  <div className="h-[90px] w-[72px] flex-none overflow-hidden rounded-[10px] bg-surface-100">
                    {src && <img src={src} alt="" className="size-full object-cover" />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link to={`/products/${item.productId}`} className="text-[15px] leading-[22px] font-semibold text-ink-900 no-underline hover:underline">
                      {item.product.name}
                    </Link>
                    <span className="text-sm text-ink-600">
                      {[orderItemDetail(item), `Qty ${item.quantity}`].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <span className="text-[15px] leading-[22px] font-bold">{formatMoney(Number(item.price) * item.quantity)}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <OrderSummary
          title="Payment summary"
          subtotal={order.subtotal}
          shipping={order.shippingFee}
          total={order.total}
          className="min-w-0 flex-[1_1_280px] gap-4 max-md:p-5"
        />
      </div>

      <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
        <InfoTile icon={MapPin} label="Delivering to" lines={orderAddressLines(order)} />
        <InfoTile icon={Truck} label="Delivery" lines={[deliveryLine(order)]} />
        <InfoTile icon={CreditCard} label="Payment" lines={[paymentLine(order)]} />
      </div>

      <p className="m-0 text-sm text-ink-600">
        Something wrong with your order?{' '}
        <a href={LEGAL_LINKS.help} className={inlineLink}>
          Contact us
        </a>{' '}
        and quote {code}.
      </p>

      <ConfirmDialog
        open={confirming}
        title="Cancel this order?"
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        destructive
        busy={cancelling}
        onConfirm={cancel}
        onCancel={() => {
          setConfirming(false)
          setCancelError(null)
        }}
        footer={
          cancelError && (
            <Alert tone="error" title="Order not cancelled">
              {cancelError}
            </Alert>
          )
        }
      >
        Order {code} ({itemCountLabel(order)}, {formatMoney(order.total)}) will be cancelled.{' '}
        {isCashOnDelivery(order)
          ? "You haven't paid anything yet, so there's nothing to refund."
          : `You'll get a full refund to ${paymentLine(order)}.`}{' '}
        We'll email you a confirmation. This can't be undone.
      </ConfirmDialog>
    </>
  )
}
