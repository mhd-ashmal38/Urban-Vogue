import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShoppingBag, Truck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'
import { shopLinks } from '@/lib/shopLinks'
import type { CartItem } from '@/services/cart'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { useDeliveryOptions, shippingFee } from '@/hooks/useDeliveryOptions'
import { cartLineKey, useCartStock } from '@/hooks/useCartStock'
import { EmptyState } from '@/components/ui/empty-state'
import { OrderSummary, SummaryTotals } from '@/components/ui/order-summary'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import { Skeleton } from '@/components/ui/skeleton'

const LOW_STOCK = 5
const primaryLink =
  'inline-flex h-control-md items-center justify-center gap-2 rounded-md bg-brand-600 px-6 text-[15px] font-semibold text-on-brand no-underline hover:bg-brand-700'
const textButton =
  'cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-ink-900 underline underline-offset-3 hover:text-accent-600'

export default function Cart() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { items, fetchCart, removeItem, updateQuantity } = useCartStore()
  const wishlist = useWishlistStore()
  const delivery = useDeliveryOptions()
  const stock = useCartStock(items)
  const [loaded, setLoaded] = useState(!isAuthenticated)
  const [updates, setUpdates] = useState<string[]>([])

  useEffect(() => {
    if (!isAuthenticated) return
    fetchCart().finally(() => setLoaded(true))
  }, [isAuthenticated, fetchCart])

  // Lower quantities to what's left, and drop sold-out lines, once stock is known.
  useEffect(() => {
    const notes: string[] = []
    const fixes: Promise<void>[] = []
    for (const item of items) {
      const left = stock.get(cartLineKey(item))
      if (left === undefined || item.quantity <= left) continue
      if (left === 0) {
        notes.push(`${item.name} in ${item.size} sold out, so we removed it.`)
        fixes.push(removeItem(item.productId, item.size, item.color))
      } else {
        notes.push(`${item.name} in ${item.size} now has only ${left} left, so we lowered the quantity to ${left}.`)
        fixes.push(updateQuantity(item.productId, left, item.size, item.color))
      }
    }
    if (notes.length) void Promise.all(fixes).then(() => setUpdates((prev) => [...prev, ...notes]))
  }, [items, stock, removeItem, updateQuantity])

  const count = items.reduce((n, i) => n + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0)
  const shipping = shippingFee(delivery, 'STANDARD', subtotal)
  const total = subtotal + shipping
  const countLabel = `${count} ${count === 1 ? 'item' : 'items'}`

  const moveToWishlist = async (item: CartItem) => {
    if (!wishlist.has(item.productId)) await wishlist.toggle(item.productId, { color: item.color, size: item.size })
    await removeItem(item.productId, item.size, item.color)
  }

  return (
    <>
      <main className="mx-auto flex max-w-[1360px] flex-col gap-5 px-4 pt-5 pb-8 md:gap-8 md:px-10 md:pt-10 md:pb-24">
        <div className="flex items-baseline gap-3 md:gap-4">
          <h1 className="m-0 font-display text-[34px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-5xl md:leading-[1.05]">
            Your bag
          </h1>
          {loaded && count > 0 && (
            <span className="text-sm font-medium text-ink-600 md:text-base">{countLabel}</span>
          )}
        </div>

        {!loaded ? (
          <div aria-busy="true" aria-label="Loading your bag" className="max-w-180">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-5 border-b border-border-200 py-6">
                <Skeleton className="h-[150px] w-[120px] rounded-md max-md:h-[120px] max-md:w-24" />
                <div className="flex flex-1 flex-col gap-2.5">
                  <Skeleton className="h-4 w-[70%]" />
                  <Skeleton className="h-3 w-[45%]" />
                  <Skeleton className="mt-auto h-11 w-30 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : count === 0 ? (
          <EmptyState
            className="py-20"
            icon={ShoppingBag}
            title="Your bag is empty"
            description="Nothing here yet. Start with the essentials — or check your wishlist for pieces you saved."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link to={shopLinks.newIn} className={primaryLink}>
                  Shop new in
                </Link>
                <Link
                  to="/wishlist"
                  className="inline-flex h-control-md items-center justify-center rounded-md border border-border-control bg-surface-0 px-6 text-[15px] font-semibold text-ink-900 no-underline hover:bg-surface-100"
                >
                  View wishlist
                </Link>
              </div>
            }
          />
        ) : (
          <div className="flex flex-wrap items-start gap-5 md:gap-12">
            <section aria-label="Items in your bag" className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
              {updates.length > 0 && (
                <div role="status" className="flex gap-3 rounded-md bg-warning-100 px-4 py-3.5 text-sm text-ink-900">
                  <div>
                    <strong className="block font-semibold">We updated your bag</strong>
                    {updates.join(' ')} Prices haven't changed.
                  </div>
                </div>
              )}
              <FreeShippingBar subtotal={subtotal} threshold={delivery?.freeShippingThreshold} />
              <ul className="m-0 list-none border-t border-border-200 p-0 max-md:-mt-2">
                {items.map((item) => {
                  const left = stock.get(cartLineKey(item))
                  return (
                    <BagLine
                      key={cartLineKey(item)}
                      item={item}
                      left={left}
                      onQuantity={(q) => updateQuantity(item.productId, q, item.size, item.color)}
                      onRemove={() => removeItem(item.productId, item.size, item.color)}
                      onSave={() => moveToWishlist(item)}
                    />
                  )
                })}
              </ul>

              {/* Mobile: totals inline, checkout in the sticky bar */}
              <div className="flex flex-col gap-3 md:hidden">
                <h2 className="m-0 font-display text-2xl leading-[1.15] font-semibold">Order summary</h2>
                <SummaryTotals subtotal={subtotal} shipping={shipping} total={total} />
                {!isAuthenticated && <GuestNote />}
              </div>

              <Link
                to={shopLinks.all}
                className="flex items-center gap-2 self-start text-sm font-semibold text-ink-900 no-underline hover:text-accent-600 max-md:hidden"
              >
                <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
                Continue shopping
              </Link>
            </section>

            <div className="sticky top-6 max-w-105 min-w-0 flex-[1_1_360px] max-md:hidden">
              <OrderSummary subtotal={subtotal} shipping={shipping} total={total} secureNote>
                <Link to="/checkout" className={primaryLink}>
                  Check out
                  <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
                </Link>
                {!isAuthenticated && <GuestNote center />}
              </OrderSummary>
            </div>
          </div>
        )}
      </main>

      {loaded && count > 0 && (
        <div className="sticky bottom-0 z-20 flex flex-col gap-2.5 border-t border-border-200 bg-surface-0 px-4 pt-3 pb-5 shadow-[0_-8px_24px_-8px_var(--shade)] md:hidden">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-ink-600">Total · {countLabel}</span>
            <span className="text-base font-bold">{formatMoney(total)}</span>
          </div>
          <Link to="/checkout" className={primaryLink}>
            Check out
            <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          </Link>
        </div>
      )}
    </>
  )
}

function GuestNote({ center }: { center?: boolean }) {
  return (
    <p className={cn('m-0 text-[13px] leading-[18px] text-ink-600', center && 'text-center')}>
      Not logged in? You'll log in or create an account at the next step. Your bag is saved.
    </p>
  )
}

function FreeShippingBar({ subtotal, threshold }: { subtotal: number; threshold?: number }) {
  if (!threshold) return null
  const met = subtotal >= threshold
  return (
    <div className="flex flex-col gap-2.5 rounded-md bg-surface-50 p-4">
      <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
        <Truck aria-hidden="true" strokeWidth={1.75} className={cn('size-[18px]', met ? 'text-success-600' : 'text-accent-600')} />
        {met ? "You've unlocked free shipping" : `Add ${formatMoney(threshold - subtotal)} more for free shipping`}
      </span>
      <div
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={threshold}
        aria-valuenow={Math.min(subtotal, threshold)}
        className="h-1.5 rounded-full bg-border-200"
      >
        <div
          className={cn('h-1.5 rounded-full', met ? 'bg-success-600' : 'bg-accent-500')}
          style={{ width: `${Math.min(100, (subtotal / threshold) * 100)}%` }}
        />
      </div>
    </div>
  )
}

interface BagLineProps {
  item: CartItem
  left: number | undefined
  onQuantity: (q: number) => void
  onRemove: () => void
  onSave: () => void
}

function BagLine({ item, left, onQuantity, onRemove, onSave }: BagLineProps) {
  const href = `/products/${item.productId}`
  const low = left !== undefined && left <= LOW_STOCK
  return (
    <li className="flex gap-4 border-b border-border-200 py-6 md:gap-6">
      <Link to={href} className="block flex-none" tabIndex={-1} aria-hidden="true">
        <div className="h-[120px] w-24 overflow-hidden rounded-md bg-surface-100 md:h-[150px] md:w-[120px]">
          {item.image && <img src={item.image} alt="" className="size-full object-cover" />}
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <Link
              to={href}
              className="text-[15px] leading-[22px] font-semibold text-ink-900 no-underline hover:text-accent-600 md:text-[17px] md:leading-[22px]"
            >
              {item.name}
            </Link>
            <span className="text-sm text-ink-600">
              Colour: {item.color} · Size: {item.size}
            </span>
            {left !== undefined && (
              <span className={cn('text-[13px] leading-[18px]', low ? 'font-semibold text-accent-600' : 'font-medium text-success-600')}>
                {low ? `Only ${left} left in ${item.size}` : 'In stock'}
              </span>
            )}
          </div>
          <span className="flex-none text-[15px] leading-[22px] font-bold md:text-[17px]">
            {formatMoney(Number(item.price) * item.quantity)}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper size="sm" value={item.quantity} onChange={onQuantity} max={left ?? 10} itemLabel={item.name} />
          <div className="flex gap-4">
            <button type="button" className={textButton} onClick={onSave}>
              <span className="md:hidden">Save</span>
              <span className="max-md:hidden">Move to wishlist</span>
            </button>
            <button type="button" className={textButton} onClick={onRemove}>
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}
