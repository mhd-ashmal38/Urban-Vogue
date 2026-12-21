import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { Lock } from 'lucide-react'
import { formatMoney } from '@/lib/format'
import { oneLineAddress } from '@/lib/address'
import { cardBrand, last4 } from '@/lib/card'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import { deliveryDays } from '@/hooks/useDeliveryOptions'
import { accountApi } from '@/services/account'
import { orderApi } from '@/services/orders'
import { useCartStore } from '@/store/cartStore'
import { useCheckoutStore } from '@/store/checkoutStore'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { OrderSummary } from '@/components/ui/order-summary'
import { CheckoutStep } from './CheckoutStep'
import { InfoCard } from './InfoCard'
import { useCheckout } from './useCheckout'
import { useCheckoutGuard } from './useCheckoutGuard'
import { useSelectedAddress } from './useSelectedAddress'

function Terms({ className }: { className?: string }) {
  return (
    <p className={className}>
      By placing your order you agree to our{' '}
      <a href={LEGAL_LINKS.terms} className="font-semibold text-accent-600">
        Terms
      </a>{' '}
      and{' '}
      <a href={LEGAL_LINKS.privacy} className="font-semibold text-accent-600">
        Privacy Policy
      </a>
      .
    </p>
  )
}

export default function CheckoutReview() {
  const navigate = useNavigate()
  const redirect = useCheckoutGuard(4)
  const address = useSelectedAddress()
  const { items, count, subtotal, shipping, total, delivery, deliveryMethod, refresh } = useCheckout()
  const { addressId, oneOffAddressId, paymentMethod, card, billingSameAsDelivery, reset } = useCheckoutStore()
  const clearLocalCart = useCartStore((s) => s.fetchCart)
  const [placing, setPlacing] = useState(false)
  const [changes, setChanges] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (redirect) return <Navigate to={redirect} replace />

  const option = delivery?.options.find((o) => o.method === deliveryMethod)
  const placeLabel = `Place order · ${formatMoney(total)}`

  const placeOrder = async () => {
    if (!addressId || !paymentMethod || (paymentMethod === 'CARD' && !card)) return
    setPlacing(true)
    setError(null)
    setChanges(null)
    try {
      const order = await orderApi.createOrder({
        addressId,
        deliveryMethod,
        paymentMethod,
        card: paymentMethod === 'CARD' ? (card ?? undefined) : undefined,
        expectedTotal: total,
      })
      if (oneOffAddressId) await accountApi.removeAddress(oneOffAddressId).catch(() => undefined)
      reset()
      await clearLocalCart()
      navigate(`/order-confirmation/UV-${order.orderNumber}`, { replace: true })
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined
      const data = isAxiosError(err) ? (err.response?.data as { code?: string; changes?: string[] } | undefined) : undefined
      if (status === 402) {
        navigate('/checkout/payment', { state: { declined: true } })
      } else if (status === 409) {
        await refresh()
        setChanges(data?.changes ?? [])
      } else {
        setError("We couldn't place your order. Nothing was charged — check your connection and try again.")
      }
    } finally {
      setPlacing(false)
    }
  }

  const placeButton = (
    <Button size="control" className="w-full" onClick={placeOrder} loading={placing} loadingText="Placing your order…">
      <Lock aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
      {placeLabel}
    </Button>
  )

  return (
    <CheckoutStep
      step={4}
      title="Check everything, then place your order."
      mobileTitle="Review order"
      back={{ to: '/checkout/payment', label: 'Back to payment' }}
      next={{ label: placeLabel, onClick: placeOrder, loading: placing, loadingText: 'Placing your order…' }}
      nextIcon={<Lock aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />}
      hideDesktopNav
      mobileBarNote={<Terms className="m-0 text-center text-xs text-ink-600" />}
      aside={
        <OrderSummary subtotal={subtotal} shipping={shipping} total={total} secureNote>
          {placeButton}
          <Terms className="m-0 text-center text-xs text-ink-600" />
        </OrderSummary>
      }
    >
      {changes && (
        <div role="status" className="rounded-md bg-warning-100 px-4 py-3.5 text-sm text-ink-900">
          <strong className="block font-semibold">Something changed since you started</strong>
          {changes.join(' ')} Please check your bag and place your order again.
        </div>
      )}
      {error && <Alert tone="error" title={error} />}

      <div className="flex flex-col gap-3">
        <InfoCard label="Ship to" changeTo="/checkout/address">
          {address ? oneLineAddress(address) : '…'}
        </InfoCard>
        <InfoCard label="Delivery" changeTo="/checkout/delivery">
          {option ? `${option.name} · ${deliveryDays(option)} · ${shipping === 0 ? 'Free' : formatMoney(shipping)}` : '…'}
        </InfoCard>
        <InfoCard label="Payment" changeTo="/checkout/payment">
          {paymentMethod === 'CASH_ON_DELIVERY'
            ? `Cash on delivery · Pay ${formatMoney(total)} when it arrives`
            : card
              ? `${cardBrand(card.number)} ending ${last4(card.number)}${billingSameAsDelivery ? ' · Billing same as delivery' : ''}`
              : ''}
        </InfoCard>
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="m-0 mb-3 font-display text-[22px] leading-[1.15] font-semibold">Items ({count})</h2>
        <ul className="m-0 list-none p-0">
          {items.map((i) => (
            <li key={`${i.productId}|${i.color}|${i.size}`} className="flex items-center gap-4 border-b border-border-200 py-4">
              <div className="h-[90px] w-[72px] flex-none overflow-hidden rounded-md bg-surface-100">
                {i.image && <img src={i.image} alt="" className="size-full object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[15px] leading-[22px] font-semibold">{i.name}</span>
                <span className="text-sm text-ink-600">
                  {i.color} · {i.size} · Qty {i.quantity}
                </span>
              </div>
              <span className="text-[15px] font-bold">{formatMoney(Number(i.price) * i.quantity)}</span>
            </li>
          ))}
        </ul>
      </div>

      <Terms className="m-0 text-[13px] leading-[18px] text-ink-600 max-md:hidden" />
    </CheckoutStep>
  )
}
