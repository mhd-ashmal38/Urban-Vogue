import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import { Heart, RotateCcw, Ruler, ShoppingBag, Truck, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { formatPrice, discountPercent } from '@/lib/format'
import { shopLinks } from '@/lib/shopLinks'
import { productBadge, productCardProps } from '@/lib/productDisplay'
import { RETURNS, SHIPPING, SIZE_GUIDE, SIZE_GUIDE_NOTE } from '@/lib/storeInfo'
import { productsApi, type Product, type ProductVariant } from '@/services/products'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { Accordion } from '@/components/ui/accordion'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/empty-state'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/ui/product-card'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import { Skeleton } from '@/components/ui/skeleton'
import { ColourPicker, SizePicker } from '@/components/ui/variant-picker'

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const LOW_STOCK = 5

type Status = 'loading' | 'ready' | 'not-found' | 'error'

function firstInStock(variant: ProductVariant | undefined): string | null {
  return STANDARD_SIZES.find((s) => (variant?.sizeStock[s] ?? 0) > 0) ?? null
}

export default function ProductDetail() {
  const { id = '' } = useParams<{ id: string }>()
  const addItem = useCartStore((s) => s.addItem)
  const wishlist = useWishlistStore()

  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[] | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [retry, setRetry] = useState(0)
  const [colour, setColour] = useState<string | null>(null)
  const [size, setSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [photo, setPhoto] = useState(0)
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)

  // Reset when the product (or "Try again") changes.
  const requestKey = `${id}#${retry}`
  const [activeKey, setActiveKey] = useState(requestKey)
  if (activeKey !== requestKey) {
    setActiveKey(requestKey)
    setStatus('loading')
    setProduct(null)
    setRelated(null)
    setPhoto(0)
    setQuantity(1)
    setAddError(null)
  }

  useEffect(() => {
    let live = true
    productsApi
      .getById(id)
      .then((p) => {
        if (!live) return
        setProduct(p)
        setColour(p.variants[0]?.color ?? null)
        setSize(firstInStock(p.variants[0]))
        setStatus('ready')
      })
      .catch((err: { response?: { status?: number } }) => {
        if (live) setStatus(err.response?.status === 404 ? 'not-found' : 'error')
      })
    productsApi
      .related(id, 4)
      .then((r) => live && setRelated(r))
      .catch(() => live && setRelated([]))
    return () => {
      live = false
    }
  }, [id, retry])

  if (status === 'loading') return <DetailSkeleton />

  if (status === 'not-found' || (status === 'error' && !product)) {
    return (
      <main className="mx-auto max-w-[1360px] p-4 md:px-10 md:pt-6 md:pb-20">
        {status === 'error' ? (
          <Alert
            tone="error"
            title="We couldn't load this product"
            action={
              <Button variant="outline" size="control-sm" onClick={() => setRetry((n) => n + 1)}>
                Try again
              </Button>
            }
          >
            Check your connection and try again.
          </Alert>
        ) : (
          <EmptyState
            className="py-20"
            title="This product isn't available"
            description="It may have sold out or been removed. Browse the rest of the shop for something similar."
            action={
              <Link
                to={shopLinks.all}
                className="inline-flex h-control-md items-center rounded-md bg-brand-600 px-6 text-[15px] font-semibold text-on-brand no-underline"
              >
                Shop all products
              </Link>
            }
          />
        )}
      </main>
    )
  }

  const p = product!
  const variant = p.variants.find((v) => v.color === colour) ?? p.variants[0]
  const images = variant?.images.length ? variant.images : []
  const price = variant?.price != null ? Number(variant.price) : Number(p.price)
  const compareAt = p.compareAtPrice != null && Number(p.compareAtPrice) > price ? Number(p.compareAtPrice) : null
  const sizeStock = size ? (variant?.sizeStock[size] ?? 0) : 0
  const availableSizes = STANDARD_SIZES.filter((s) => s in (variant?.sizeStock ?? {}))
  const badge = productBadge(p)

  const group = p.category.parent
  const crumbs: Crumb[] = [{ label: 'Home', href: '/', hideOnMobile: true }]
  if (group) crumbs.push({ label: group.name, href: shopLinks.group(group.slug) })
  crumbs.push({
    label: p.category.name,
    href: group ? shopLinks.sub(group.slug, p.category.slug) : shopLinks.group(p.category.slug),
  })
  crumbs.push({ label: p.name, hideOnMobile: true })

  const stockNote = !size
    ? { tone: 'text-error-600', text: 'Sold out in this colour — try another colour' }
    : sizeStock <= LOW_STOCK
      ? { tone: 'text-accent-600', text: `Only ${sizeStock} left in ${size} — ships in 1–2 business days` }
      : { tone: 'text-success-600', text: 'In stock — ships in 1–2 business days' }

  const pickColour = (c: string) => {
    const v = p.variants.find((x) => x.color === c)
    setColour(c)
    setPhoto(0)
    setQuantity(1)
    setAddError(null)
    if (!size || (v?.sizeStock[size] ?? 0) === 0) setSize(firstInStock(v))
  }

  const pickSize = (s: string) => {
    setSize(s)
    setQuantity(1)
    setAddError(null)
  }

  const addToBag = async () => {
    if (!variant) return
    if (!size) {
      setAddError('Choose a size to add this to your bag.')
      return
    }
    if (quantity > sizeStock) {
      setAddError(`Only ${sizeStock} left in ${size}. Lower the quantity and try again.`)
      return
    }
    setAdding(true)
    setAddError(null)
    try {
      await addItem({
        productId: p.id,
        name: p.name,
        price,
        quantity,
        size,
        color: variant.color,
        image: variant.images[0],
      })
      toast.success(`Added to your bag: ${p.name} (${variant.color}, ${size})`)
    } catch {
      setAddError("We couldn't add this to your bag. Try again.")
    } finally {
      setAdding(false)
    }
  }

  const wishlisted = wishlist.ids.includes(p.id)
  const sizeGuideLink = (
    <button
      type="button"
      onClick={() => setGuideOpen(true)}
      className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-sm font-semibold text-accent-600 hover:underline"
    >
      <Ruler aria-hidden="true" strokeWidth={1.75} className="size-4" />
      Size guide
    </button>
  )

  const wishlistButton = (
    <button
      type="button"
      aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
      aria-pressed={wishlisted}
      onClick={() => wishlist.toggle(p.id)}
      className="grid size-12 flex-none cursor-pointer place-items-center rounded-md border border-border-control bg-surface-0 text-ink-900"
    >
      <Heart aria-hidden="true" strokeWidth={1.75} className={cn('size-5', wishlisted && 'fill-accent-500 text-accent-500')} />
    </button>
  )

  return (
    <main className="mx-auto flex max-w-[1360px] flex-col gap-6 pb-32 md:px-10 md:pt-6 md:pb-20">
      <div className="max-md:hidden">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="flex flex-wrap items-start gap-6 md:gap-14">
        {/* Gallery */}
        <div className="min-w-0 flex-[1_1_560px] md:grid md:grid-cols-[80px_minmax(0,1fr)] md:gap-4">
          <div className="flex flex-col gap-3 max-md:hidden">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`View photo ${i + 1}`}
                aria-current={i === photo}
                onClick={() => setPhoto(i)}
                className="cursor-pointer rounded-md border-0 bg-transparent p-0 outline-offset-2 aria-current:outline-2 aria-current:outline-ink-900"
              >
                <img src={src} alt="" className="block h-24 w-full rounded-md bg-surface-100 object-cover" />
              </button>
            ))}
          </div>
          <div className="relative">
            <div className="aspect-[4/5] w-full overflow-hidden bg-surface-100 md:rounded-lg">
              {images[photo] && (
                <img src={images[photo]} alt={`${p.name} in ${variant?.color}`} className="size-full object-cover" />
              )}
            </div>
            {badge && (
              <span className="absolute top-4 left-4">
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </span>
            )}
            {images.length > 1 && (
              <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 md:hidden">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`View photo ${i + 1}`}
                    aria-current={i === photo}
                    onClick={() => setPhoto(i)}
                    className="relative h-1.5 w-1.5 cursor-pointer rounded-full border-0 bg-ink-500 p-0 before:absolute before:-inset-4 aria-current:w-5 aria-current:bg-ink-900"
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Buy box */}
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-6 px-4 md:gap-7 md:px-0">
          <div className="md:hidden">
            <Breadcrumbs items={crumbs} />
          </div>
          <div className="flex flex-col gap-2 max-md:-mt-3 md:gap-2.5">
            <span className="text-[13px] leading-[18px] font-medium text-ink-600 max-md:hidden">
              {group ? `${group.name} · ${p.category.name}` : p.category.name}
            </span>
            <h1 className="m-0 font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.02em] md:text-[44px] md:leading-[1.05]">
              {p.name}
            </h1>
            <span className="flex items-baseline gap-2 text-[22px] leading-[30px] font-semibold md:text-2xl md:leading-8">
              {formatPrice(price)}
              {compareAt && (
                <>
                  <s className="text-base font-normal text-ink-500">{formatPrice(compareAt)}</s>
                  <span className="text-base text-accent-600">-{discountPercent(price, compareAt)}%</span>
                </>
              )}
            </span>
          </div>

          {colour && <ColourPicker colours={p.variants.map((v) => v.color)} value={colour} onChange={pickColour} />}

          <SizePicker
            sizes={availableSizes.map((s) => ({ value: s, disabled: (variant?.sizeStock[s] ?? 0) === 0 }))}
            value={size}
            onChange={pickSize}
            labelAction={sizeGuideLink}
            hint={<span className={cn('text-[13px] leading-[18px] font-medium', stockNote.tone)}>{stockNote.text}</span>}
          />

          <div className="flex flex-col gap-3">
            <div className="flex gap-3 max-md:hidden">
              <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, sizeStock)} itemLabel={p.name} />
              <Button size="control" className="flex-1" iconLeft={ShoppingBag} loading={adding} loadingText="Adding…" onClick={addToBag}>
                Add to bag
              </Button>
              {wishlistButton}
            </div>
            <div className="md:hidden">
              <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, sizeStock)} itemLabel={p.name} />
            </div>
            {addError && (
              <p role="alert" className="m-0 text-sm font-medium text-error-600">
                {addError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, ...SHIPPING },
              { icon: RotateCcw, ...RETURNS },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-3 rounded-md bg-surface-50 p-4">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 flex-none text-ink-900" />
                <span className="text-[13px] leading-[18px] text-ink-600">
                  <b className="block font-semibold text-ink-900">{title}</b>
                  {body}
                </span>
              </div>
            ))}
          </div>

          <Accordion
            defaultValue="description"
            items={[
              ...(p.description ? [{ value: 'description', title: 'Description', content: p.description }] : []),
              {
                value: 'fit',
                title: 'Size & fit',
                content: (
                  <>
                    {SIZE_GUIDE_NOTE}{' '}
                    <button
                      type="button"
                      onClick={() => setGuideOpen(true)}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-accent-600 hover:underline"
                    >
                      Open the size guide
                    </button>
                  </>
                ),
              },
              {
                value: 'delivery',
                title: 'Delivery & returns',
                content: `${SHIPPING.title}, ${SHIPPING.body.toLowerCase()}. ${RETURNS.title}: ${RETURNS.body.toLowerCase()}.`,
              },
            ]}
          />
        </div>
      </div>

      {/* You may also like */}
      {(related === null || related.length > 0) && (
        <section aria-labelledby="related-heading" className="flex flex-col gap-6 px-4 pt-6 md:px-0 md:pt-12">
          <div className="flex items-end justify-between gap-4">
            <h2
              id="related-heading"
              className="m-0 font-display text-2xl leading-[1.1] font-semibold tracking-[-0.015em] text-ink-900 md:text-[32px]"
            >
              You may also like
            </h2>
            {group && (
              <Link
                to={shopLinks.sub(group.slug, p.category.slug)}
                className="text-[15px] leading-5 font-semibold text-accent-600 no-underline hover:underline max-md:hidden"
              >
                View all {p.category.name} →
              </Link>
            )}
          </div>
          <ProductGrid>
            {related === null
              ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
              : related.map((r) => (
                  <ProductCard
                    key={r.id}
                    {...productCardProps(r)}
                    wishlisted={wishlist.ids.includes(r.id)}
                    onWishlistToggle={() => wishlist.toggle(r.id)}
                  />
                ))}
          </ProductGrid>
        </section>
      )}

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-border-200 bg-surface-0 px-4 pt-3 pb-5 shadow-[0_-8px_24px_-8px_var(--shade)] md:hidden">
        <div className="flex flex-none flex-col">
          <span className="text-xs font-medium text-ink-600">
            {variant?.color}
            {size && ` · ${size}`}
          </span>
          <span className="text-lg leading-6 font-bold">{formatPrice(price)}</span>
        </div>
        <Button size="control" className="flex-1" iconLeft={ShoppingBag} loading={adding} loadingText="Adding…" onClick={addToBag}>
          Add to bag
        </Button>
        {wishlistButton}
      </div>

      <SizeGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
    </main>
  )
}

const CM_PER_IN = 2.54

function SizeGuideDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [unit, setUnit] = useState<'cm' | 'in'>('cm')
  const show = (cm: number) => (unit === 'cm' ? cm : Math.round((cm / CM_PER_IN) * 2) / 2)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[rgb(12_12_11/0.55)]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-32px)] w-[calc(100%-32px)] max-w-140 -translate-1/2 flex-col gap-5 overflow-y-auto rounded-lg bg-surface-0 p-7 text-ink-900 shadow-lg max-md:p-5">
          <div className="flex items-center justify-between">
            <Dialog.Title className="m-0 font-display text-[28px] leading-[1.1] font-semibold">Size guide</Dialog.Title>
            <Dialog.Close
              aria-label="Close size guide"
              className="grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-surface-100 text-ink-900"
            >
              <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Garment measurements for each size.</Dialog.Description>
          <div role="group" aria-label="Units" className="flex gap-2">
            {(['cm', 'in'] as const).map((u) => (
              <Chip key={u} label={u} selected={unit === u} onClick={() => setUnit(u)} />
            ))}
          </div>
          <table className="w-full border-collapse text-[15px] leading-5">
            <thead>
              <tr className="text-left text-[13px] text-ink-600">
                <th className="py-2 font-semibold">Size</th>
                <th className="py-2 font-semibold">Chest</th>
                <th className="py-2 font-semibold">Length</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_GUIDE.map((row) => (
                <tr key={row.size} className="border-t border-border-200">
                  <td className="py-3 font-semibold">{row.size}</td>
                  <td className="py-3">{show(row.chest)}</td>
                  <td className="py-3">{show(row.length)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m-0 text-[13px] leading-[18px] text-ink-600">{SIZE_GUIDE_NOTE}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function DetailSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading product" className="mx-auto flex max-w-[1360px] flex-col gap-6 md:px-10 md:pt-6 md:pb-20">
      <Skeleton className="h-5 w-64 max-md:hidden" />
      <div className="flex flex-wrap items-start gap-6 md:gap-14">
        <Skeleton className="aspect-[4/5] min-w-0 flex-[1_1_560px] md:rounded-lg" />
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-5 px-4 md:px-0">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </main>
  )
}
