import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, Check, ChevronDown, Lock, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import { CHECKOUT_STEPS, useCheckoutStore } from '@/store/checkoutStore'
import { useCartStore } from '@/store/cartStore'
import { useDeliveryOptions, shippingFee } from '@/hooks/useDeliveryOptions'
import { SummaryTotals } from '@/components/ui/order-summary'
import Wordmark from './Wordmark'

/**
 * Checkout pages: slim header (back to bag, wordmark, secure), step indicator,
 * page, legal footer. No site navigation, so nothing pulls people out of checkout.
 */
export default function CheckoutLayout() {
  const { pathname } = useLocation()
  const step = Math.max(0, CHECKOUT_STEPS.findIndex((s) => pathname.startsWith(s.path)))
  const next = CHECKOUT_STEPS[step + 1]?.label ?? 'Place order'
  const fetchCart = useCartStore((s) => s.fetchCart)
  const setCartLoaded = useCheckoutStore((s) => s.setCartLoaded)

  useEffect(() => {
    setCartLoaded(false)
    fetchCart().finally(() => setCartLoaded(true))
  }, [fetchCart, setCartLoaded])

  return (
    <div data-theme="light" className="flex min-h-screen flex-col bg-surface-0 text-ink-900 [color-scheme:light]">
      <header className="border-b border-border-200 bg-surface-0">
        <div className="mx-auto grid h-15 max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-2 md:h-auto md:px-10 md:py-4">
          <Link
            to="/cart"
            aria-label="Back to bag"
            className="flex items-center gap-2 text-sm font-semibold text-ink-900 no-underline max-md:size-11 max-md:justify-center max-md:rounded-md"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-5 md:size-[18px]" />
            <span className="max-md:hidden">Back to bag</span>
          </Link>
          <Link to="/" className="no-underline" aria-label="Urban Vogue home">
            <Wordmark className="text-[15px] md:text-xl" />
          </Link>
          <span className="flex items-center gap-2 justify-self-end text-sm font-semibold text-ink-600 max-md:size-11 max-md:justify-center">
            <Lock aria-hidden="true" strokeWidth={1.75} className="size-5 md:size-[18px]" />
            <span className="max-md:sr-only">Secure checkout</span>
          </span>
        </div>
      </header>

      {/* Mobile: step bar and collapsible summary */}
      <div className="flex flex-col gap-2 border-b border-border-200 px-4 py-3 md:hidden">
        <div className="flex justify-between text-[13px] leading-[18px] font-semibold">
          <span>
            Step {step + 1} of {CHECKOUT_STEPS.length} · {CHECKOUT_STEPS[step].label}
          </span>
          <span className="font-medium text-ink-600">Next: {next}</span>
        </div>
        <div className="grid grid-cols-4 gap-1" aria-hidden="true">
          {CHECKOUT_STEPS.map((s, i) => (
            <span key={s.path} className={cn('h-1 rounded-full', i <= step ? 'bg-ink-900' : 'bg-border-200')} />
          ))}
        </div>
      </div>
      <MobileSummary />

      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 pt-6 pb-8 md:gap-10 md:px-10 md:pt-8 md:pb-20">
        <ol aria-label="Checkout steps" className="m-0 flex max-w-180 list-none items-center gap-3 p-0 max-md:hidden">
          {CHECKOUT_STEPS.map((s, i) => {
            const done = i < step
            const current = i === step
            return (
              <li key={s.path} className={cn('flex items-center gap-3', i > 0 && 'flex-1')}>
                {i > 0 && <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-border-200" />}
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <span
                    aria-current={current ? 'step' : undefined}
                    className={cn(
                      'box-border grid size-8 place-items-center rounded-full text-sm leading-none',
                      current && 'bg-accent-500 font-bold text-white',
                      done && 'bg-brand-600 text-on-brand',
                      !current && !done && 'border-[1.5px] border-border-control text-ink-600'
                    )}
                  >
                    {done ? <Check aria-label="Done" strokeWidth={2} className="size-4" /> : i + 1}
                  </span>
                  {done ? (
                    <Link to={s.path} className="text-ink-900 no-underline hover:text-accent-600">
                      {s.label}
                    </Link>
                  ) : (
                    <span className={current ? undefined : 'text-ink-600'}>{s.label}</span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
        <Outlet />
      </main>

      <footer className="flex justify-center gap-4 border-t border-border-200 px-10 py-5 text-xs text-ink-600 max-md:hidden">
        <span>© Urban Vogue</span>
        <a href={LEGAL_LINKS.privacy} className="text-ink-600 underline">
          Privacy
        </a>
        <a href={LEGAL_LINKS.terms} className="text-ink-600 underline">
          Terms
        </a>
        <a href={LEGAL_LINKS.help} className="text-ink-600 underline">
          Help
        </a>
      </footer>
    </div>
  )
}

function MobileSummary() {
  const [open, setOpen] = useState(false)
  const items = useCartStore((s) => s.items)
  const method = useCheckoutStore((s) => s.deliveryMethod)
  const delivery = useDeliveryOptions()
  const count = items.reduce((n, i) => n + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0)
  const shipping = shippingFee(delivery, method, subtotal)

  return (
    <div className="border-b border-border-200 bg-surface-50 md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-order-summary"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent px-4 py-3.5 text-sm font-semibold text-ink-900"
      >
        <span className="flex items-center gap-2">
          <ShoppingBag aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          {open ? 'Hide' : 'Show'} order summary · {count} {count === 1 ? 'item' : 'items'}
          <ChevronDown aria-hidden="true" strokeWidth={1.75} className={cn('size-4', open && 'rotate-180')} />
        </span>
        <span className="text-base font-bold">{formatMoney(subtotal + shipping)}</span>
      </button>
      {open && (
        <div id="mobile-order-summary" className="flex flex-col gap-4 px-4 pb-5">
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {items.map((i) => (
              <li key={`${i.productId}|${i.color}|${i.size}`} className="flex items-center gap-3 text-sm">
                <div className="h-15 w-12 flex-none overflow-hidden rounded-sm bg-surface-100">
                  {i.image && <img src={i.image} alt="" className="size-full object-cover" />}
                </div>
                <span className="flex-1">
                  <b className="block font-semibold">{i.name}</b>
                  <span className="text-[13px] text-ink-600">
                    {i.color} · {i.size} · Qty {i.quantity}
                  </span>
                </span>
                <span className="font-semibold">{formatMoney(Number(i.price) * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <SummaryTotals subtotal={subtotal} shipping={shipping} total={subtotal + shipping} />
        </div>
      )}
    </div>
  )
}
