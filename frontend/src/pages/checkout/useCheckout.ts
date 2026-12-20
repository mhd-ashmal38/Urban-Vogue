import { useCartStore } from '@/store/cartStore'
import { useCheckoutStore } from '@/store/checkoutStore'
import { useDeliveryOptions, shippingFee } from '@/hooks/useDeliveryOptions'
import type { SummaryItem } from '@/components/ui/order-summary'

/** Bag lines and totals for the checkout, with the chosen delivery method priced in. */
export function useCheckout() {
  const { items, fetchCart } = useCartStore()
  const deliveryMethod = useCheckoutStore((s) => s.deliveryMethod)
  const loaded = useCheckoutStore((s) => s.cartLoaded)
  const delivery = useDeliveryOptions()

  const count = items.reduce((n, i) => n + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0)
  const shipping = shippingFee(delivery, deliveryMethod, subtotal)
  const summaryItems: SummaryItem[] = items.map((i) => ({
    key: `${i.productId}|${i.color}|${i.size}`,
    name: i.name,
    detail: [i.color, i.size].filter(Boolean).join(' · '),
    quantity: i.quantity,
    price: Number(i.price) * i.quantity,
    image: i.image,
  }))

  return {
    items,
    loaded,
    count,
    subtotal,
    shipping,
    total: Math.round((subtotal + shipping) * 100) / 100,
    summaryItems,
    delivery,
    deliveryMethod,
    refresh: fetchCart,
  }
}
