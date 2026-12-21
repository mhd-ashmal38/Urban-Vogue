import { useEffect, useState } from 'react'
import { formatPrice } from '../lib/format'
import { orderApi, type DeliveryMethod, type DeliveryOption, type DeliveryOptions } from '../services/orders'

let cache: DeliveryOptions | null = null
let pending: Promise<DeliveryOptions> | null = null

/** Delivery options and the free-shipping threshold, fetched once per page load. Null until loaded. */
export function useDeliveryOptions(): DeliveryOptions | null {
  const [options, setOptions] = useState<DeliveryOptions | null>(cache)

  useEffect(() => {
    if (cache) return
    pending ??= orderApi.deliveryOptions()
    let live = true
    pending
      .then((o) => {
        cache = o
        if (live) setOptions(o)
      })
      .catch(() => {
        pending = null
      })
    return () => {
      live = false
    }
  }, [])

  return options
}

/** Shipping fee for a method and subtotal; mirrors the API's pricing. */
export function shippingFee(options: DeliveryOptions | null, method: DeliveryMethod, subtotal: number): number {
  const option = options?.options.find((o) => o.method === method)
  if (!option || subtotal === 0) return 0
  if (option.freeOverThreshold && subtotal >= options!.freeShippingThreshold) return 0
  return option.fee
}

/** "3–5 business days" */
export function deliveryDays(option: Pick<DeliveryOption, 'minDays' | 'maxDays'>): string {
  return `${option.minDays}–${option.maxDays} business days`
}

/** "2pm" from "14:00" */
export function cutoffLabel(cutoff: string): string {
  const [h, m] = cutoff.split(':').map(Number)
  const hour = h % 12 || 12
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`
}

/** "3–5 business days · Free on orders over $50, otherwise $5" */
export function deliveryDescription(option: DeliveryOption, threshold: number): string {
  const terms = option.freeOverThreshold
    ? `Free on orders over ${formatPrice(threshold)}, otherwise ${formatPrice(option.fee)}`
    : option.cutoff
      ? `Order by ${cutoffLabel(option.cutoff)} to ship today`
      : ''
  return [deliveryDays(option), terms].filter(Boolean).join(' · ')
}

