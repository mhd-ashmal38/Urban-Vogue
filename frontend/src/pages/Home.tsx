import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Lock, RotateCcw, Scissors, Truck, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { shopLinks } from '@/lib/shopLinks'
import { productCardProps } from '@/lib/productDisplay'
import { useCategoryTree } from '@/hooks/useCategoryTree'
import { productsApi, type CategoryGroup, type Product } from '@/services/products'
import { useAuthStore } from '@/store/authStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/ui/product-card'

/** Tile copy per group (from the mockup); other groups list their subcategories. */
const TILE_COPY: Record<string, string> = {
  topwear: 'Tees, shirts, hoodies and jackets',
  bottomwear: 'Trousers, jeans, shorts and skirts',
  footwear: 'Sneakers, boots and loafers',
}
const TILE_TINTS = ['bg-brand-100', 'bg-accent-100', 'bg-brand-200']

const REASSURANCE: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Truck, title: 'Free shipping over $50', body: 'Orders under $50 ship for a flat $5.' },
  { icon: Lock, title: 'Secure checkout', body: 'Your payment details are encrypted end to end.' },
  { icon: RotateCcw, title: 'Easy returns', body: 'Changed your mind? Send it back, no questions.' },
  { icon: Scissors, title: 'Made to last', body: 'Heavyweight fabrics and honest construction.' },
]

const eyebrow = 'text-overline font-bold uppercase text-accent-600'
const sectionTitle = 'm-0 font-display text-[26px] leading-[1.1] font-semibold tracking-[-0.015em] text-ink-900 md:text-4xl md:leading-[1.1]'
const container = 'mx-auto max-w-[1360px] px-4 md:px-10'

export default function Home() {
  const groups = useCategoryTree()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <main>
      <Hero />
      <CategoryTiles groups={groups} />
      <NewThisWeek />
      <Reassurance />
      {!isAuthenticated && <MembersBand />}
    </main>
  )
}

function Hero() {
  return (
    <>
      {/* Desktop: copy beside the oxblood campaign block */}
      <section className={cn(container, 'flex flex-wrap items-stretch gap-12 pt-12 pb-16 max-md:hidden')}>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col justify-center gap-6">
          <span className={eyebrow}>New season · Autumn / Winter</span>
          <h1 className="m-0 font-display text-[88px] leading-[0.98] font-semibold tracking-[-0.03em] text-ink-900">
            Wear the city.
          </h1>
          <p className="m-0 max-w-110 text-lg leading-7 text-ink-600">
            Heavyweight tees, sharp tailoring and street-ready sneakers. Built for long days and longer nights.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to={shopLinks.newIn}
              className="inline-flex h-control-md items-center gap-2 rounded-md bg-brand-600 px-6 text-[15px] font-semibold text-on-brand no-underline"
            >
              Shop new in
              <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            </Link>
            <Link
              to={shopLinks.group('footwear')}
              className="inline-flex h-control-md items-center rounded-md border border-border-control bg-surface-0 px-6 text-[15px] font-semibold text-ink-900 no-underline"
            >
              Explore footwear
            </Link>
          </div>
        </div>
        <div className="relative min-h-140 flex-[1_1_560px] overflow-hidden rounded-lg bg-accent-500" aria-hidden="true">
          <div className="absolute right-16 bottom-0 h-110 w-70 rounded-t-[140px] bg-accent-100" />
          <div className="absolute right-[270px] bottom-0 h-[290px] w-[190px] rounded-t-[95px] bg-auth-panel-shade" />
          <div className="absolute right-[150px] bottom-75 size-21 rounded-full bg-ink-900" />
          <span className="absolute top-6 left-6 inline-flex h-6 items-center rounded-sm bg-surface-0 px-2.5 text-[11px] leading-none font-bold tracking-[0.06em] text-ink-900 uppercase">
            Campaign
          </span>
        </div>
      </section>

      {/* Mobile: one oxblood card with the headline inside */}
      <section className="px-4 pt-5 pb-8 md:hidden">
        <div className="relative box-border flex h-95 flex-col justify-end gap-3 overflow-hidden rounded-lg bg-accent-500 p-5">
          <div aria-hidden="true">
            <div className="absolute top-10 right-5 h-50 w-35 rounded-t-[70px] bg-accent-100" />
            <div className="absolute top-[110px] right-[130px] h-[130px] w-[90px] rounded-t-[45px] bg-auth-panel-shade" />
          </div>
          <span className="relative text-overline font-bold text-accent-100 uppercase">New season</span>
          <h1 className="relative m-0 font-display text-[52px] leading-[0.98] font-semibold tracking-[-0.02em] text-white">
            Wear the city.
          </h1>
          <Link
            to={shopLinks.newIn}
            className="relative flex h-control-md items-center justify-center gap-2 rounded-md bg-white text-[15px] font-semibold text-accent-500 no-underline"
          >
            Shop new in
            <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          </Link>
        </div>
      </section>
    </>
  )
}

function CategoryTiles({ groups }: { groups: CategoryGroup[] }) {
  if (groups.length === 0) return null
  return (
    <section className="mx-auto flex max-w-[1360px] flex-col gap-4 pb-8 md:gap-8 md:px-10 md:pt-8 md:pb-20">
      <div className="flex flex-col gap-2 px-4 md:px-0">
        <span className={cn(eyebrow, 'max-md:hidden')}>Shop by category</span>
        <h2 className={sectionTitle}>
          <span className="md:hidden">Shop by category</span>
          <span className="max-md:hidden">Start with the essentials</span>
        </h2>
      </div>
      <div className="flex gap-3 overflow-x-auto px-4 md:grid md:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] md:gap-6 md:overflow-visible md:px-0">
        {groups.map((g, i) => (
          <Link
            key={g.id}
            to={shopLinks.group(g.slug)}
            className="flex w-[150px] flex-none flex-col gap-2.5 text-ink-900 no-underline md:w-auto md:min-w-0 md:gap-4"
          >
            <span
              aria-hidden="true"
              className={cn('block aspect-[3/4] w-full rounded-2xl md:aspect-[4/3] md:rounded-lg', TILE_TINTS[i % TILE_TINTS.length])}
            />
            <span className="flex items-end justify-between gap-3">
              <span className="flex flex-col gap-1">
                <span className="font-display text-xl leading-[1.1] font-semibold md:text-[28px]">{g.name}</span>
                <span className="text-sm text-ink-600 max-md:hidden">
                  {TILE_COPY[g.slug] ?? g.children.map((c) => c.name).join(', ')}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="grid size-11 flex-none place-items-center rounded-full border border-border-control max-md:hidden"
              >
                <ArrowRight strokeWidth={1.75} className="size-[18px]" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function NewThisWeek() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)
  const wishlist = useWishlistStore()

  useEffect(() => {
    const ctrl = new AbortController()
    productsApi
      .catalog({ sort: 'newest', limit: 4 }, ctrl.signal)
      .then((page) => setProducts(page.items))
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true)
      })
    return () => ctrl.abort()
  }, [])

  // Hide the row if the request fails or nothing is new.
  if (failed || products?.length === 0) return null

  return (
    <section className={cn(container, 'flex flex-col gap-4 pb-10 md:gap-8 md:pb-20')}>
      <div className="flex flex-wrap items-baseline justify-between gap-4 md:items-end">
        <div className="flex flex-col gap-2">
          <span className={cn(eyebrow, 'max-md:hidden')}>Just landed</span>
          <h2 className={sectionTitle}>New this week</h2>
        </div>
        <Link
          to={shopLinks.newIn}
          className="text-sm font-semibold text-accent-600 no-underline hover:underline md:text-[15px] md:leading-5"
        >
          View all<span className="max-md:hidden"> new in →</span>
        </Link>
      </div>
      <ProductGrid className="gap-x-3 gap-y-4 md:gap-x-6 md:gap-y-6">
        {products
          ? products.map((p) => (
              <ProductCard
                key={p.id}
                {...productCardProps(p)}
                wishlisted={wishlist.ids.includes(p.id)}
                onWishlistToggle={() => wishlist.toggle(p.id)}
              />
            ))
          : Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
      </ProductGrid>
    </section>
  )
}

function Reassurance() {
  return (
    <section className="bg-surface-50">
      <div className={cn(container, 'flex flex-col gap-4 py-8 md:gap-8 md:py-20')}>
        <div className="flex flex-col gap-2">
          <span className={cn(eyebrow, 'max-md:hidden')}>Why Urban Vogue</span>
          <h2 className={sectionTitle}>Shop with confidence</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] md:gap-6">
          {REASSURANCE.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex min-w-0 flex-col gap-2.5 rounded-2xl bg-surface-0 p-4 md:gap-3 md:rounded-lg md:p-6">
              <span className="grid size-10 place-items-center rounded-md bg-accent-100 text-accent-600 md:size-11">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
              </span>
              <span className="text-sm font-bold md:text-base md:leading-6">{title}</span>
              <span className="text-sm text-ink-600 max-md:hidden">{body}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function MembersBand() {
  return (
    <section className={cn(container, 'py-8 md:py-20')}>
      {/* Desktop: oxblood band */}
      <div className="flex flex-wrap items-center justify-between gap-8 rounded-lg bg-accent-500 p-14 max-md:hidden">
        <div className="flex max-w-140 flex-col gap-3">
          <span className="text-overline font-bold text-accent-100 uppercase">Members</span>
          <span className="font-display text-[44px] leading-[1.05] font-semibold text-white">First look at every drop.</span>
          <span className="text-base text-accent-100">
            Create an account to save your sizes, build a wishlist and check out in seconds.
          </span>
        </div>
        <Link
          to="/register"
          className="inline-flex h-control-md items-center rounded-md bg-white px-6 text-[15px] font-semibold text-accent-500 no-underline"
        >
          Create account
        </Link>
      </div>

      {/* Mobile: Urban Black card */}
      <div className="flex flex-col gap-3 rounded-lg bg-brand-600 px-5 py-7 md:hidden">
        <span className="font-display text-[30px] leading-[1.05] font-semibold text-on-brand">First look at every drop.</span>
        <span className="text-sm text-on-brand opacity-80">Save your sizes, build a wishlist and check out in seconds.</span>
        <Link
          to="/register"
          className="mt-2 flex h-control-md items-center justify-center rounded-md border border-on-brand text-[15px] font-semibold text-on-brand no-underline"
        >
          Create account
        </Link>
      </div>
    </section>
  )
}
