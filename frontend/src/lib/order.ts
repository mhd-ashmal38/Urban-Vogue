import type { DeliveryOption, Order, OrderItem, OrderStatus } from '@/services/orders'
import { cityLine, streetLine } from './address'
import { formatMoney } from './format'

/** "UV-10482" */
export const orderCode = (o: Pick<Order, 'orderNumber'>) => `UV-${o.orderNumber}`

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const shortFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** "19 Dec 2026" */
export const formatDate = (d: string | Date) => dateFmt.format(new Date(d))
/** "19 Dec 2026, 12:46" */
export const formatDateTime = (d: string | Date) => `${dateFmt.format(new Date(d))}, ${timeFmt.format(new Date(d))}`
/** "19 Dec, 12:46" */
export const formatShortDateTime = (d: string | Date) => `${shortFmt.format(new Date(d))}, ${timeFmt.format(new Date(d))}`

/** Adds business days (Mon–Fri) to a date. */
export function addBusinessDays(from: string | Date, days: number): Date {
  const d = new Date(from)
  let left = days
  while (left > 0) {
    d.setDate(d.getDate() + 1)
    const day = d.getDay()
    if (day !== 0 && day !== 6) left--
  }
  return d
}

/** "22–24 Dec" (or "22 Dec" when both ends match). */
export function deliveryWindow(placedAt: string, option: Pick<DeliveryOption, 'minDays' | 'maxDays'>): string {
  const a = addBusinessDays(placedAt, option.minDays)
  const b = addBusinessDays(placedAt, option.maxDays)
  if (a.toDateString() === b.toDateString()) return shortFmt.format(a)
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${shortFmt.format(b)}`
  return `${shortFmt.format(a)} – ${shortFmt.format(b)}`
}

/** Latest expected delivery date: "24 Dec". */
export const arrivesBy = (placedAt: string, option: Pick<DeliveryOption, 'maxDays'>) =>
  shortFmt.format(addBusinessDays(placedAt, option.maxDays))

/** Name, street and city lines. Falls back to the address snapshot saved on the order. */
export function orderAddressLines(order: Pick<Order, 'address' | 'shippingAddress'>): string[] {
  if (order.address) return [order.address.fullName, streetLine(order.address), cityLine(order.address)]
  // Snapshot: "Name, Street[, Apt], City, ST 12345, Country"
  const parts = order.shippingAddress.split(', ')
  if (parts.length < 5) return [order.shippingAddress]
  const [name, ...rest] = parts
  rest.pop() // country
  const stateZip = rest.pop()!
  const city = rest.pop()!
  return [name, rest.join(', '), `${city}, ${stateZip}`]
}

export const isCashOnDelivery = (o: Pick<Order, 'paymentMethod'>) => o.paymentMethod === 'CASH_ON_DELIVERY'

/** "Visa ending 4242", or "Cash on delivery" */
export const paymentLine = (o: Pick<Order, 'paymentMethod' | 'cardBrand' | 'cardLast4'>) =>
  isCashOnDelivery(o) ? 'Cash on delivery' : o.cardLast4 ? `${o.cardBrand ?? 'Card'} ending ${o.cardLast4}` : 'Card'

/** "Standard · Free" or "Express · $15.00" */
export function deliveryLine(o: Pick<Order, 'deliveryMethod' | 'shippingFee'>): string {
  const name = o.deliveryMethod === 'EXPRESS' ? 'Express' : 'Standard'
  return `${name} · ${Number(o.shippingFee) === 0 ? 'Free' : formatMoney(o.shippingFee)}`
}

/** Number of pieces, counting quantities. */
export const itemCount = (o: Pick<Order, 'items'>) => o.items.reduce((n, i) => n + i.quantity, 0)

/** "2 items" */
export const itemCountLabel = (o: Pick<Order, 'items'>) => {
  const n = itemCount(o)
  return `${n} ${n === 1 ? 'item' : 'items'}`
}

/** Image for the ordered colour, or the product's first image. */
export function orderItemImage(item: OrderItem): string | null {
  if (item.image) return item.image
  const variants = item.product.variants ?? []
  const v = variants.find((x) => x.color === item.color) ?? variants[0]
  return v?.images[0] ?? null
}

/** "Bone · M" */
export const orderItemDetail = (item: OrderItem) => [item.color, item.size].filter(Boolean).join(' · ')

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

/** Index of the last reached step in placed → processing → shipped → delivered. */
export function statusStep(status: OrderStatus): number {
  return { PENDING: 0, PROCESSING: 1, SHIPPED: 2, DELIVERED: 3, CANCELLED: 0 }[status]
}

export const STATUS_TONE: Record<OrderStatus, 'warning' | 'accent' | 'success' | 'error' | 'neutral'> = {
  PENDING: 'warning',
  PROCESSING: 'warning',
  SHIPPED: 'accent',
  DELIVERED: 'success',
  CANCELLED: 'error',
}

export type OrderFilter = 'all' | 'active' | 'delivered' | 'cancelled'

export const ORDER_FILTERS: { key: OrderFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'In progress' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function matchesFilter(o: Pick<Order, 'status'>, f: OrderFilter): boolean {
  if (f === 'all') return true
  if (f === 'delivered') return o.status === 'DELIVERED'
  if (f === 'cancelled') return o.status === 'CANCELLED'
  return o.status === 'PENDING' || o.status === 'PROCESSING' || o.status === 'SHIPPED'
}

/** Where the order stands in one phrase: "Arrives in 3–5 business days", "Delivered 18 Nov"… */
export function orderProgressNote(
  o: Pick<Order, 'status' | 'createdAt' | 'deliveredAt' | 'cancelledAt' | 'deliveryMethod'>,
  options?: DeliveryOption[]
): string | null {
  const option = options?.find((x) => x.method === o.deliveryMethod)
  switch (o.status) {
    case 'DELIVERED':
      return o.deliveredAt ? `Delivered ${shortFmt.format(new Date(o.deliveredAt))}` : 'Delivered'
    case 'CANCELLED':
      return o.cancelledAt ? `Refunded ${shortFmt.format(new Date(o.cancelledAt))}` : 'Refunded'
    case 'SHIPPED':
      return option ? `Arrives by ${arrivesBy(o.createdAt, option)}` : null
    default:
      return option ? `Arrives in ${option.minDays}–${option.maxDays} business days` : null
  }
}
