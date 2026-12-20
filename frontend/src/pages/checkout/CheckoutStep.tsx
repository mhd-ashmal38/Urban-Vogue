import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { OrderSummary } from '@/components/ui/order-summary'
import { useCheckout } from './useCheckout'

interface CheckoutStepProps {
  step: number
  /** Desktop heading, e.g. "Where should we send it?" */
  title: string
  /** Shorter mobile heading, e.g. "Delivery address" */
  mobileTitle: string
  description?: string
  children: ReactNode
  back: { to: string; label: string }
  next: { label: string; onClick: () => void; loading?: boolean; loadingText?: string; disabled?: boolean }
  /** Replaces the default summary (items + totals + "Edit bag"). */
  aside?: ReactNode
  /** Mobile sticky bar: replaces the "Total" row. */
  mobileBarNote?: ReactNode
  /** Mobile sticky bar button label, when it differs from next.label. */
  mobileNextLabel?: string
  /** Hide the arrow on the next button (e.g. "Place order"). */
  nextIcon?: ReactNode
  /** Hide the desktop back/next row (when the summary holds the only primary button). */
  hideDesktopNav?: boolean
}

/** One checkout step: heading, content, back + continue, and the order summary beside it. */
export function CheckoutStep({
  step,
  title,
  mobileTitle,
  description,
  children,
  back,
  next,
  aside,
  mobileBarNote,
  mobileNextLabel,
  nextIcon,
  hideDesktopNav,
}: CheckoutStepProps) {
  const { summaryItems, subtotal, shipping, total } = useCheckout()
  const nextButton = (label: string, className?: string) => (
    <Button
      size="control"
      className={className}
      onClick={next.onClick}
      loading={next.loading}
      loadingText={next.loadingText}
      disabled={next.disabled}
    >
      {nextIcon}
      {label}
      {!nextIcon && <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />}
    </Button>
  )

  return (
    <>
      <div className="flex flex-wrap items-start gap-12">
        <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-1.5 md:gap-2">
            <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-accent-600 uppercase max-md:hidden">
              Step {step}
            </span>
            <h1 className="m-0 font-display text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[40px]">
              <span className="md:hidden">{mobileTitle}</span>
              <span className="max-md:hidden">{title}</span>
            </h1>
            {description && <p className="m-0 text-sm text-ink-600 md:text-[15px] md:leading-[22px]">{description}</p>}
          </div>
          {children}
          <div className={cn('flex flex-wrap items-center justify-between gap-4 max-md:hidden', hideDesktopNav && 'hidden')}>
            <Link to={back.to} className="flex items-center gap-2 text-sm font-semibold text-ink-900 no-underline hover:text-accent-600">
              <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
              {back.label}
            </Link>
            {nextButton(next.label)}
          </div>
        </section>
        <div className="sticky top-6 max-w-110 min-w-0 flex-[1_1_380px] max-md:hidden">
          {aside ?? (
            <OrderSummary
              items={summaryItems}
              subtotal={subtotal}
              shipping={shipping}
              total={total}
              secureNote
              action={
                <Link to="/cart" className="text-sm font-semibold text-accent-600 no-underline hover:underline">
                  Edit bag
                </Link>
              }
            />
          )}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 -mb-8 mt-auto flex flex-col gap-2.5 border-t border-border-200 bg-surface-0 px-4 pt-3 pb-5 shadow-[0_-8px_24px_-8px_var(--shade)] md:hidden">
        {mobileBarNote === undefined ? (
          <div className="flex justify-between text-sm">
            <span className="font-medium text-ink-600">Total</span>
            <span className="text-base font-bold">{formatMoney(total)}</span>
          </div>
        ) : null}
        {nextButton(mobileNextLabel ?? next.label, 'w-full')}
        {mobileBarNote}
      </div>
    </>
  )
}
