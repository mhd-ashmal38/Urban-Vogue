import { Navigate, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'
import { oneLineAddress } from '@/lib/address'
import { deliveryDescription, shippingFee } from '@/hooks/useDeliveryOptions'
import { useCheckoutStore } from '@/store/checkoutStore'
import type { DeliveryMethod } from '@/services/orders'
import { RadioCard } from '@/components/ui/radio-card'
import { Skeleton } from '@/components/ui/skeleton'
import { CheckoutStep } from './CheckoutStep'
import { InfoCard } from './InfoCard'
import { useCheckout } from './useCheckout'
import { useCheckoutGuard } from './useCheckoutGuard'
import { useSelectedAddress } from './useSelectedAddress'

export default function CheckoutDelivery() {
  const navigate = useNavigate()
  const redirect = useCheckoutGuard(2)
  const address = useSelectedAddress()
  const { delivery, subtotal } = useCheckout()
  const { deliveryMethod, setDeliveryMethod } = useCheckoutStore()

  if (redirect) return <Navigate to={redirect} replace />

  return (
    <CheckoutStep
      step={2}
      title="How fast do you want it?"
      mobileTitle="Delivery method"
      back={{ to: '/checkout/address', label: 'Back to address' }}
      next={{ label: 'Continue to payment', onClick: () => navigate('/checkout/payment'), disabled: !delivery }}
    >
      <InfoCard label="Ship to" changeTo="/checkout/address">
        {address ? oneLineAddress(address) : <Skeleton className="mt-1 h-4 w-72" />}
      </InfoCard>
      {delivery ? (
        <div role="radiogroup" aria-label="Delivery method" className="flex flex-col gap-3">
          {delivery.options.map((option) => {
            const fee = shippingFee(delivery, option.method, subtotal)
            return (
              <RadioCard
                key={option.method}
                name="delivery"
                value={option.method}
                checked={deliveryMethod === option.method}
                onChange={(v) => setDeliveryMethod(v as DeliveryMethod)}
              >
                <span className="flex justify-between gap-3">
                  <span className="text-[15px] leading-[22px] font-bold">{option.name}</span>
                  <span className={cn('text-[15px] leading-[22px] font-bold', fee === 0 && 'text-success-600')}>
                    {fee === 0 ? 'Free' : formatMoney(fee)}
                  </span>
                </span>
                <span className="text-sm text-ink-600">{deliveryDescription(option, delivery.freeShippingThreshold)}</span>
              </RadioCard>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading delivery options">
          <Skeleton className="h-20 rounded-md" />
          <Skeleton className="h-20 rounded-md" />
        </div>
      )}
      <p className="m-0 text-[13px] leading-[18px] text-ink-600">
        Delivery times are estimates from the day your order ships. We'll email tracking as soon as it leaves us.
      </p>
    </CheckoutStep>
  )
}
