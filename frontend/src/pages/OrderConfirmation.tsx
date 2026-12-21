import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, CircleCheck, CreditCard, MapPin, Truck } from 'lucide-react'
import { orderApi, type Order } from '@/services/orders'
import { useAuthStore } from '@/store/authStore'
import { deliveryDays, useDeliveryOptions } from '@/hooks/useDeliveryOptions'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import {
  deliveryLine,
  deliveryWindow,
  formatDateTime,
  orderAddressLines,
  orderCode,
  orderItemDetail,
  orderItemImage,
  paymentLine,
  isCashOnDelivery,
} from '@/lib/order'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { InfoTile } from '@/components/ui/info-tile'
import { OrderSummary } from '@/components/ui/order-summary'
import { ProgressTimeline } from '@/components/ui/progress-timeline'
import { Skeleton } from '@/components/ui/skeleton'

const inlineLink = 'font-semibold text-accent-600 underline underline-offset-2'

export default function OrderConfirmation() {
  const { id = '' } = useParams<{ id: string }>()
  const user = useAuthStore((s) => s.user)
  const delivery = useDeliveryOptions()
  const [order, setOrder] = useState<Order | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [prevKey, setPrevKey] = useState(`${id}:${attempt}`)

  // Reset when the order or attempt changes (render-time, not in an effect).
  if (prevKey !== `${id}:${attempt}`) {
    setPrevKey(`${id}:${attempt}`)
    setOrder(null)
    setFailed(false)
  }

  useEffect(() => {
    let live = true
    orderApi
      .getOrderById(id)
      .then((o) => live && setOrder(o))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [id, attempt])

  const firstName = user?.name?.split(' ')[0]

  return (
    <main className="mx-auto box-border flex max-w-[1280px] flex-wrap items-start gap-14 px-10 pt-14 pb-24 max-md:gap-6 max-md:px-4 max-md:pt-7 max-md:pb-12">
      {failed ? (
        <div className="flex-1">
          <Alert
            tone="error"
            title="We couldn't load your order"
            action={
              <Button variant="outline" size="control-sm" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </Button>
            }
          >
            Your order went through. Check your connection and try again, or find it in{' '}
            <Link to="/account/orders" className={inlineLink}>
              My orders
            </Link>
            .
          </Alert>
        </div>
      ) : !order ? (
        <ConfirmationSkeleton />
      ) : (
        <Confirmation order={order} firstName={firstName} email={user?.email} deliveryOptions={delivery?.options} />
      )}
    </main>
  )
}

function Confirmation({
  order,
  firstName,
  email,
  deliveryOptions,
}: {
  order: Order
  firstName?: string
  email?: string
  deliveryOptions?: { method: string; minDays: number; maxDays: number }[]
}) {
  const code = orderCode(order)
  const option = deliveryOptions?.find((o) => o.method === order.deliveryMethod)
  const items = order.items.map((item) => ({
    key: item.id,
    name: item.product.name,
    detail: orderItemDetail(item),
    quantity: item.quantity,
    price: Number(item.price) * item.quantity,
    image: orderItemImage(item),
  }))

  const summary = (
    <OrderSummary
      title={`Order ${code}`}
      items={items}
      subtotal={order.subtotal}
      shipping={order.shippingFee}
      total={order.total}
      className="max-md:p-5"
    />
  )

  return (
    <>
      <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 max-md:gap-6">
        <div className="flex flex-col items-start gap-3.5 max-md:gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-brand-100 text-success-600">
            <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-7" />
          </span>
          <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-accent-600 uppercase">Order placed</span>
          <h1 className="m-0 font-display text-[52px] leading-[1.05] font-semibold tracking-[-0.02em] max-md:text-[36px]">
            {firstName ? `Thank you, ${firstName}.` : 'Thank you.'}
          </h1>
          <p className="m-0 max-w-[520px] text-[17px] leading-[26px] text-ink-600 max-md:text-[15px] max-md:leading-[22px]">
            Your order <b className="text-ink-900">{code}</b> is confirmed.
            {email && (
              <>
                {' '}
                We've emailed the details to <b className="text-ink-900">{email}</b>.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-5 rounded-[20px] border border-border-200 p-7 max-md:p-5">
          <h2 className="m-0 font-display text-xl leading-[1.15] font-semibold tracking-[-0.01em]">What happens next</h2>
          <ProgressTimeline
            label="Order progress"
            steps={[
              { label: 'Order placed', detail: formatDateTime(order.createdAt), done: true },
              { label: 'Processing', detail: "We're packing your order" },
              { label: 'Shipped', detail: 'Tracking link by email' },
              { label: 'Delivered', detail: option ? `Est. ${deliveryWindow(order.createdAt, option)}` : undefined },
            ]}
          />
        </div>

        <div className="md:hidden">{summary}</div>

        <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
          <InfoTile icon={MapPin} label="Delivering to" lines={orderAddressLines(order)} />
          <InfoTile
            icon={Truck}
            label="Delivery"
            lines={[deliveryLine(order), ...(option ? [`Arrives in ${deliveryDays(option)}`] : [])]}
          />
          <InfoTile icon={CreditCard} label="Payment" lines={[
              paymentLine(order),
              isCashOnDelivery(order) ? `Pay ${formatMoney(order.total)} on delivery` : `Charged ${formatMoney(order.total)}`,
            ]} />
        </div>

        <div className="flex flex-wrap gap-3 max-md:flex-col">
          <Link to={`/account/orders/${code}`} className={cn(buttonVariants({ size: 'control' }), 'px-6 no-underline')}>
            View order
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link to="/" className={cn(buttonVariants({ variant: 'outline', size: 'control' }), 'px-6 no-underline')}>
            Continue shopping
          </Link>
        </div>

        <p className="m-0 text-sm text-ink-600 max-md:text-[13px] max-md:leading-[18px]">
          Need to change something? <span className="max-md:hidden">You can cancel</span>
          <span className="md:hidden">Cancel</span> from{' '}
          <Link to="/account/orders" className={inlineLink}>
            My orders
          </Link>{' '}
          while it's <span className="max-md:hidden">still Pending, or{' '}
          <a href={LEGAL_LINKS.help} className={inlineLink}>
            contact us
          </a>
          .</span>
          <span className="md:hidden">Pending.</span>
        </p>
      </section>

      <div className="min-w-0 max-w-[440px] flex-[1_1_380px] max-md:hidden">{summary}</div>
    </>
  )
}

function ConfirmationSkeleton() {
  return (
    <>
      <section aria-busy="true" aria-label="Loading your order" className="flex min-w-0 flex-[999_1_560px] flex-col gap-8">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-12 w-[60%]" />
        <Skeleton className="h-5 w-[80%]" />
        <Skeleton className="h-[186px] w-full rounded-[20px]" />
        <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
          <Skeleton className="h-[120px] rounded-md" />
          <Skeleton className="h-[120px] rounded-md" />
          <Skeleton className="h-[120px] rounded-md" />
        </div>
      </section>
      <Skeleton className="h-[430px] max-w-[440px] flex-[1_1_380px] rounded-lg max-md:hidden" />
    </>
  )
}
