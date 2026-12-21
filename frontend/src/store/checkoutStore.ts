import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CardDetails, DeliveryMethod, PaymentMethod } from '@/services/orders'

interface CheckoutStore {
  addressId: string | null
  /** Address created for this order only ("Save to my address book" unticked); removed after the order. */
  oneOffAddressId: string | null
  deliveryMethod: DeliveryMethod
  /** Null until the payment step is completed. */
  paymentMethod: PaymentMethod | null
  /** Kept in memory only, never persisted. */
  card: CardDetails | null
  billingSameAsDelivery: boolean
  /** The bag has been loaded from the API since checkout opened. */
  cartLoaded: boolean
  setCartLoaded: (loaded: boolean) => void
  setAddress: (id: string, oneOff?: boolean) => void
  setDeliveryMethod: (method: DeliveryMethod) => void
  setCard: (card: CardDetails, billingSameAsDelivery: boolean) => void
  setCashOnDelivery: () => void
  reset: () => void
}

export const useCheckoutStore = create<CheckoutStore>()(
  persist(
    (set) => ({
      addressId: null,
      oneOffAddressId: null,
      deliveryMethod: 'STANDARD',
      paymentMethod: null,
      card: null,
      billingSameAsDelivery: true,
      cartLoaded: false,
      setCartLoaded: (cartLoaded) => set({ cartLoaded }),
      setAddress: (id, oneOff = false) => set({ addressId: id, oneOffAddressId: oneOff ? id : null }),
      setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
      setCard: (card, billingSameAsDelivery) => set({ paymentMethod: 'CARD', card, billingSameAsDelivery }),
      setCashOnDelivery: () => set({ paymentMethod: 'CASH_ON_DELIVERY', card: null }),
      reset: () =>
        set({ addressId: null, oneOffAddressId: null, deliveryMethod: 'STANDARD', paymentMethod: null, card: null, billingSameAsDelivery: true }),
    }),
    {
      name: 'uv-checkout',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ addressId, oneOffAddressId, deliveryMethod, billingSameAsDelivery }) => ({
        addressId,
        oneOffAddressId,
        deliveryMethod,
        billingSameAsDelivery,
      }),
    }
  )
)

export const CHECKOUT_STEPS = [
  { path: '/checkout/address', label: 'Address' },
  { path: '/checkout/delivery', label: 'Delivery' },
  { path: '/checkout/payment', label: 'Payment' },
  { path: '/checkout/review', label: 'Review' },
] as const
