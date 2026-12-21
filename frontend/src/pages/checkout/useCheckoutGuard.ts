import { useCheckoutStore } from '@/store/checkoutStore'
import { useCartStore } from '@/store/cartStore'

/**
 * Where to send someone who reached a step too early: the bag when it's
 * empty, or the first step they haven't completed. Null when they can stay.
 */
export function useCheckoutGuard(step: 1 | 2 | 3 | 4): string | null {
  const loaded = useCheckoutStore((s) => s.cartLoaded)
  const addressId = useCheckoutStore((s) => s.addressId)
  const paid = useCheckoutStore((s) => s.paymentMethod === 'CASH_ON_DELIVERY' || s.card !== null)
  const count = useCartStore((s) => s.items.length)

  if (loaded && count === 0) return '/cart'
  if (step >= 2 && !addressId) return '/checkout/address'
  if (step >= 4 && !paid) return '/checkout/payment'
  return null
}
