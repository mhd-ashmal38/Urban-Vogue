import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, X } from 'lucide-react'
import type { WishlistItem } from '@/services/account'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { accountLinks } from '@/lib/accountLinks'
import { formatPrice } from '@/lib/format'
import { shopLinks } from '@/lib/shopLinks'
import { cn } from '@/lib/utils'
import { Alert } from '@/components/ui/alert'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { EmptyState } from '@/components/ui/empty-state'
import { ProductCardSkeleton } from '@/components/ui/product-card'

const LOW_STOCK = 3
const grid = 'm-0 grid list-none grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 gap-y-8 p-0 max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-6'

function Heading({ count }: { count?: number }) {
  return (
    <div className="flex flex-wrap items-baseline gap-3.5">
      <h1 className="m-0 font-display text-[48px] leading-[1.05] font-semibold tracking-[-0.02em] max-md:text-[32px]">Wishlist</h1>
      {count !== undefined && (
        <span className="text-base font-medium text-ink-600">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      )}
    </div>
  )
}

export default function Wishlist() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const items = useWishlistStore((s) => s.items)
  const sync = useWishlistStore((s) => s.sync)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isAuthenticated) return
    let live = true
    sync().catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [isAuthenticated, sync, attempt])

  return (
    <main className="mx-auto box-border flex max-w-[1360px] flex-col gap-7 px-10 pt-10 pb-24 max-md:gap-5 max-md:px-4 max-md:pt-6 max-md:pb-12">
      {!isAuthenticated ? (
        <>
          <Heading />
          <EmptyState
            className="rounded-[20px] py-18"
            icon={Heart}
            title="Log in to keep your wishlist"
            description="Pieces you save now stay on this device. Log in or create an account to keep them everywhere and get price-drop alerts."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/login" state={{ from: accountLinks.wishlist }} className={cn(buttonVariants({ size: 'control' }), 'px-6 no-underline')}>
                  Log in
                </Link>
                <Link to="/register" className={cn(buttonVariants({ variant: 'outline', size: 'control' }), 'px-6 no-underline')}>
                  Create account
                </Link>
              </div>
            }
          />
        </>
      ) : failed ? (
        <>
          <Heading />
          <Alert
            tone="error"
            title="We couldn't load your wishlist"
            action={
              <Button
                variant="outline"
                size="control-sm"
                onClick={() => {
                  setFailed(false)
                  setAttempt((n) => n + 1)
                }}
              >
                Try again
              </Button>
            }
          >
            Check your connection and try again. Your saved pieces are safe.
          </Alert>
        </>
      ) : !items ? (
        <>
          <Heading />
          <ul aria-busy="true" aria-label="Loading your wishlist" className={grid}>
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i}>
                <ProductCardSkeleton />
              </li>
            ))}
          </ul>
        </>
      ) : items.length === 0 ? (
        <>
          <Heading />
          <EmptyState
            className="rounded-[20px] py-18"
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any piece to keep it here. Your saved sizes come with it."
            action={
              <Link to={shopLinks.newIn} className={cn(buttonVariants({ size: 'control' }), 'px-6 no-underline')}>
                Shop new in
              </Link>
            }
          />
        </>
      ) : (
        <>
          <Heading count={items.length} />
          <div className="flex items-center gap-3 rounded-md bg-surface-50 px-4 py-3.5 text-sm">
            <Heart aria-hidden="true" strokeWidth={1.75} className="size-[18px] flex-none text-accent-600" />
            <span>
              We'll email you when a saved piece drops in price or comes back in stock.{' '}
              <Link to={accountLinks.profile} className="font-semibold text-accent-600 underline underline-offset-2">
                Manage alerts
              </Link>
            </span>
          </div>
          <ul className={grid}>
            {items.map((item) => (
              <li key={item.id} className="flex">
                <WishlistCard item={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

/** What the card shows for a saved piece: its price now, stock for the saved size, and a badge. */
function describe(item: WishlistItem) {
  const { product } = item
  const variant = product.variants.find((v) => v.color === item.color) ?? product.variants[0]
  const price = Number(variant?.price ?? product.price)
  const stock = variant
    ? item.size
      ? (variant.sizeStock[item.size] ?? 0)
      : Object.values(variant.sizeStock).reduce((a, b) => a + b, 0)
    : 0
  const saved = Number(item.savedPrice)
  const dropped = saved > price
  const wasPrice = dropped ? saved : product.compareAtPrice && Number(product.compareAtPrice) > price ? Number(product.compareAtPrice) : null

  let badge: { label: string; variant: BadgeProps['variant'] } | null = null
  if (stock === 0) badge = { label: 'Out of stock', variant: 'ink' }
  else if (dropped) badge = { label: 'Price dropped', variant: 'accent' }
  else if (item.size && stock <= LOW_STOCK) badge = { label: `Only ${stock} left`, variant: 'soft' }

  return {
    variant,
    price,
    wasPrice,
    stock,
    badge,
    image: variant?.images[0],
    detail: item.size ? [variant?.color, item.size].filter(Boolean).join(' · ') : 'Choose a size',
  }
}

function WishlistCard({ item }: { item: WishlistItem }) {
  const { product } = item
  const remove = useWishlistStore((s) => s.remove)
  const setNotify = useWishlistStore((s) => s.setNotify)
  const addItem = useCartStore((s) => s.addItem)
  const [state, setState] = useState<'idle' | 'adding' | 'added' | 'failed'>('idle')
  const { variant, price, wasPrice, stock, badge, image, detail } = describe(item)
  const href = `/products/${product.id}`

  const addToBag = async () => {
    if (!variant || !item.size) return
    setState('adding')
    try {
      await addItem({
        productId: product.id,
        name: product.name,
        price,
        quantity: 1,
        size: item.size,
        color: variant.color,
        image: image ?? null,
      })
      setState('added')
    } catch {
      setState('failed')
    }
  }

  const action =
    stock === 0 ? (
      <Button
        variant="outline"
        size="control"
        className="h-11 w-full"
        aria-pressed={item.notify}
        onClick={() => setNotify(item.productId, !item.notify).catch(() => undefined)}
      >
        {item.notify ? "We'll email you" : 'Notify me'}
      </Button>
    ) : !item.size ? (
      <Link to={href} className={cn(buttonVariants({ variant: 'outline', size: 'control' }), 'h-11 w-full no-underline')}>
        Choose size<span className="sr-only"> for {product.name}</span>
      </Link>
    ) : (
      <Button
        size="control"
        className="h-11 w-full"
        iconLeft={ShoppingBag}
        onClick={addToBag}
        loading={state === 'adding'}
        loadingText="Adding…"
        aria-label={`Add ${product.name} to bag`}
      >
        {state === 'added' ? 'Added to bag' : 'Add to bag'}
      </Button>
    )

  return (
    <article className="flex min-w-0 flex-1 flex-col gap-2.5">
      <div className="relative">
        <Link to={href} tabIndex={-1} aria-hidden="true" className="block">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-[16px] bg-surface-100">
            {image && <img src={image} alt="" className="size-full object-cover" />}
          </div>
        </Link>
        {badge && (
          <Badge variant={badge.variant} className="absolute top-2.5 left-2.5">
            {badge.label}
          </Badge>
        )}
        <button
          type="button"
          aria-label={`Remove ${product.name} from wishlist`}
          onClick={() => remove(item.productId)}
          className="absolute top-2 right-2 grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-surface-0 text-ink-900 shadow-[0_1px_2px_var(--shade)]"
        >
          <X aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
        </button>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-medium text-ink-600">{product.category?.name}</span>
        <Link to={href} className="text-[15px] leading-5 font-semibold text-ink-900 no-underline hover:underline">
          {product.name}
        </Link>
        <span className="text-[15px] leading-[22px] font-semibold">
          {formatPrice(price)}
          {wasPrice && (
            <>
              {' '}
              <s className="font-normal text-ink-600">
                <span className="sr-only">was </span>
                {formatPrice(wasPrice)}
              </s>
            </>
          )}
        </span>
        <span className="text-[13px] leading-[18px] text-ink-600">{detail}</span>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        {action}
        {state === 'failed' && (
          <p role="alert" className="m-0 text-xs font-medium text-error-600">
            We couldn't add it. Try again.
          </p>
        )}
      </div>
    </article>
  )
}
