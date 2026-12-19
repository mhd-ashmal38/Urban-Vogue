import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import { ChevronDown, ListFilter, PackageOpen, Search, X } from 'lucide-react'
import { formatPrice } from '@/lib/format'
import { shopLinks } from '@/lib/shopLinks'
import { productCardProps } from '@/lib/productDisplay'
import { useCategoryTree } from '@/hooks/useCategoryTree'
import { productsApi, type CatalogFacets, type CatalogQuery, type CatalogSort, type Product } from '@/services/products'
import { useWishlistStore } from '@/store/wishlistStore'
import { Alert } from '@/components/ui/alert'
import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/empty-state'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/ui/product-card'
import FilterPanel from './products/FilterPanel'
import { SORT_LABELS, useCatalogParams } from './products/useCatalogParams'

const PAGE_SIZE = 12
/** After this long without data, show the error instead of skeletons. */
const LOAD_TIMEOUT_MS = 10_000

type Status = 'loading' | 'ready' | 'error'

export default function Products() {
  const { query, update, clearFilters, filterCount, key } = useCatalogParams()
  const groups = useCategoryTree()
  const wishlist = useWishlistStore()

  const [items, setItems] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [facets, setFacets] = useState<CatalogFacets | null>(null)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<Status>('loading')
  const [loadingMore, setLoadingMore] = useState(false)
  const [retry, setRetry] = useState(0)
  const [sheetOpen, setSheetOpen] = useState(false)
  // First page whenever the filters change (or on "Try again").
  const requestKey = `${key}#${retry}`
  const [activeKey, setActiveKey] = useState(requestKey)
  if (activeKey !== requestKey) {
    setActiveKey(requestKey)
    setStatus('loading')
    setPage(1)
  }

  useEffect(() => {
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort('timeout'), LOAD_TIMEOUT_MS)
    productsApi
      .catalog({ ...query, page: 1, limit: PAGE_SIZE }, ctrl.signal)
      .then((res) => {
        setItems(res.items)
        setTotal(res.total)
        setFacets(res.facets)
        setStatus('ready')
      })
      .catch(() => {
        if (ctrl.signal.reason !== 'unmount') setStatus('error')
      })
      .finally(() => window.clearTimeout(timer))
    return () => {
      window.clearTimeout(timer)
      ctrl.abort('unmount')
    }
    // `requestKey` captures every field of `query`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const res = await productsApi.catalog({
        ...query,
        page: page + 1,
        limit: PAGE_SIZE,
      })
      setItems((prev) => [...prev, ...res.items])
      setPage(page + 1)
    } catch {
      setStatus('error')
    } finally {
      setLoadingMore(false)
    }
  }

  // Titles and breadcrumbs from the category tree.
  const group = groups.find((g) => g.slug === query.category)
  const oneSub = query.sub?.length === 1 ? group?.children.find((c) => c.slug === query.sub![0]) : undefined
  const title = query.q
    ? `Results for “${query.q}”`
    : (oneSub?.name ?? group?.name ?? (query.sort === 'newest' && !query.category ? 'New in' : 'All products'))
  const description = oneSub?.description ?? group?.description ?? undefined

  const crumbs: Crumb[] = [{ label: 'Home', href: '/' }]
  if (group) crumbs.push({ label: group.name, href: shopLinks.group(group.slug) })
  if (oneSub) crumbs.push({ label: oneSub.name })
  if (!group) crumbs.push({ label: title })

  const chips = appliedChips(query, facets)
  const subCount = oneSub ? facets?.subcategories.find((s) => s.slug === oneSub.slug)?.count : undefined
  const isEmptyCategory = status === 'ready' && total === 0 && oneSub && subCount === 0 && filterCount === 1 && !query.q

  const countText = status === 'loading' ? 'Loading…' : `${total} ${total === 1 ? 'product' : 'products'}`

  return (
    <main className="mx-auto flex max-w-[1360px] flex-col gap-4 p-4 md:gap-6 md:px-10 md:pt-6 md:pb-20">
      <Breadcrumbs items={crumbs} />
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-4xl leading-[1.05] font-semibold tracking-[-0.02em] md:text-5xl md:leading-[1.05]">{title}</h1>
        {description && <p className="m-0 text-[15px] leading-[22px] text-ink-600 max-md:hidden">{description}</p>}
      </div>

      {/* Mobile: sticky Filters / Sort bar */}
      <div className="sticky top-15 z-10 grid grid-cols-2 gap-2 bg-surface-0 py-1 md:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-border-control bg-surface-0 text-sm leading-none font-semibold text-ink-900"
        >
          <ListFilter aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          Filters
          {filterCount > 0 && (
            <span className="min-w-5 rounded-full bg-accent-500 text-[11px] leading-5 font-bold text-white">
              <span className="sr-only">, </span>
              {filterCount}
              <span className="sr-only"> applied</span>
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface-0 text-sm leading-none font-semibold text-ink-900"
        >
          Sort: {SORT_LABELS[query.sort ?? 'newest'].long}
          <ChevronDown aria-hidden="true" strokeWidth={1.75} className="size-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-start gap-10">
        {/* Desktop sidebar */}
        <aside aria-label="Filters" className="max-w-70 min-w-0 flex-[1_1_240px] max-md:hidden">
          <div className="flex items-center justify-between border-b border-border-200 pb-2">
            <span className="flex items-center gap-2 text-base font-bold">
              <ListFilter aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
              Filters
            </span>
            {filterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-accent-600 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          <FilterPanel idPrefix="side" query={query} facets={facets} update={update} />
        </aside>

        <section aria-label="Products" className="flex min-w-0 flex-[999_1_560px] flex-col gap-4 md:gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 md:flex-wrap">
              <span aria-live="polite" className="mr-2 text-sm font-semibold whitespace-nowrap text-ink-900 max-md:hidden">
                {countText}
              </span>
              {chips.map((c) => (
                <Chip key={c.key} label={c.label} onRemove={() => update(c.remove)} />
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-ink-600 max-md:hidden">
              Sort
              <span className="relative flex items-center">
                <select
                  value={query.sort}
                  onChange={(e) => update({ sort: e.target.value as CatalogSort })}
                  className="h-11 cursor-pointer appearance-none rounded-md border border-border-control bg-surface-0 pr-10 pl-3.5 text-sm leading-none font-semibold text-ink-900"
                >
                  {(Object.keys(SORT_LABELS) as CatalogSort[]).map((s) => (
                    <option key={s} value={s}>
                      {SORT_LABELS[s].long}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="pointer-events-none absolute right-3 size-[18px] text-ink-900"
                />
              </span>
            </label>
          </div>
          <span className="text-sm font-semibold md:hidden">{countText}</span>

          {status === 'error' && (
            <Alert
              tone="error"
              title="We couldn't load products"
              action={
                <Button variant="outline" size="control-sm" onClick={() => setRetry((n) => n + 1)}>
                  Try again
                </Button>
              }
            >
              Check your connection and try again. Your filters are saved.
            </Alert>
          )}

          {status === 'loading' && (
            <ProductGrid className="gap-x-3 gap-y-4 md:gap-x-6 md:gap-y-6">
              {Array.from({ length: 6 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </ProductGrid>
          )}

          {status === 'ready' && total === 0 && isEmptyCategory && group && oneSub && (
            <EmptyState
              className="py-20"
              icon={PackageOpen}
              title={`${oneSub.name} are restocking`}
              description={`This category is empty right now. New pieces land every week — check back soon or browse the rest of ${group.name}.`}
              action={
                <Link
                  to={shopLinks.group(group.slug)}
                  className="inline-flex h-control-md items-center rounded-md bg-brand-600 px-6 text-[15px] font-semibold text-on-brand no-underline"
                >
                  Shop all {group.name.toLowerCase()}
                </Link>
              }
            />
          )}

          {status === 'ready' && total === 0 && !isEmptyCategory && (
            <EmptyState
              className="py-20"
              icon={Search}
              title={query.q && filterCount === 0 ? 'No products found' : 'No matches for these filters'}
              description={noResultsText(title, query, filterCount)}
              action={
                filterCount > 0 ? (
                  <Button variant="outline" size="control" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                ) : (
                  <Link
                    to={shopLinks.all}
                    className="inline-flex h-control-md items-center rounded-md border border-border-control px-6 text-[15px] font-semibold text-ink-900 no-underline"
                  >
                    Browse all products
                  </Link>
                )
              }
            />
          )}

          {status === 'ready' && total > 0 && (
            <>
              <ProductGrid className="grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-3 gap-y-4 md:gap-x-6 md:gap-y-6">
                {items.map((p) => (
                  <ProductCard
                    key={p.id}
                    {...productCardProps(p)}
                    wishlisted={wishlist.ids.includes(p.id)}
                    onWishlistToggle={() => wishlist.toggle(p.id)}
                  />
                ))}
              </ProductGrid>
              <div className="flex flex-col items-center gap-3 pt-4 pb-4 md:pt-6">
                <span className="text-[13px] leading-[18px] text-ink-600 md:text-sm">
                  Showing {items.length} of {total}
                </span>
                <div
                  role="progressbar"
                  aria-label="Products shown"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={items.length}
                  className="h-1 w-50 rounded-full bg-border-200 max-md:hidden"
                >
                  <div className="h-1 rounded-full bg-ink-900" style={{ width: `${(items.length / total) * 100}%` }} />
                </div>
                {items.length < total && (
                  <Button
                    variant="outline"
                    size="control"
                    className="max-md:w-full"
                    loading={loadingMore}
                    loadingText="Loading…"
                    onClick={loadMore}
                  >
                    Load more
                  </Button>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Mobile filters sheet */}
      <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink-900/40 md:hidden" />
          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90svh] flex-col rounded-t-lg bg-surface-0 text-ink-900 shadow-lg md:hidden">
            <div className="flex flex-none justify-center pt-2" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-border-200" />
            </div>
            <div className="flex flex-none items-center justify-between border-b border-border-200 py-2 pr-2 pl-4">
              <Dialog.Title className="m-0 font-display text-2xl leading-none font-semibold">Filters</Dialog.Title>
              <Dialog.Description className="sr-only">Narrow the products by category, price, size, colour and stock.</Dialog.Description>
              <div className="flex items-center gap-1">
                {filterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer border-0 bg-transparent px-2 text-sm font-semibold text-accent-600"
                  >
                    Clear all
                  </button>
                )}
                <Dialog.Close
                  aria-label="Close filters"
                  className="grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-ink-900"
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
                </Dialog.Close>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4">
              <FilterPanel idPrefix="sheet" showSort query={query} facets={facets} update={update} />
            </div>
            <div className="flex-none border-t border-border-200 bg-surface-0 px-4 pt-3 pb-5">
              <Dialog.Close asChild>
                <Button size="control" className="w-full" loading={status === 'loading'} loadingText="Updating…">
                  Show {total} {total === 1 ? 'product' : 'products'}
                </Button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  )
}

interface AppliedChip {
  key: string
  label: string
  remove: Partial<CatalogQuery>
}

/** Removable chips for each applied filter, in sidebar order. */
function appliedChips(query: CatalogQuery, facets: CatalogFacets | null): AppliedChip[] {
  const chips: AppliedChip[] = []
  if (query.q) chips.push({ key: 'q', label: `“${query.q}”`, remove: { q: undefined } })
  for (const slug of query.sub ?? []) {
    const name = facets?.subcategories.find((s) => s.slug === slug)?.name ?? slug
    chips.push({
      key: `sub-${slug}`,
      label: name,
      remove: { sub: query.sub!.filter((s) => s !== slug) },
    })
  }
  for (const size of query.size ?? []) {
    chips.push({
      key: `size-${size}`,
      label: `Size ${size}`,
      remove: { size: query.size!.filter((s) => s !== size) },
    })
  }
  for (const colour of query.colour ?? []) {
    chips.push({
      key: `colour-${colour}`,
      label: colour,
      remove: { colour: query.colour!.filter((c) => c !== colour) },
    })
  }
  if (query.inStock) chips.push({ key: 'stock', label: 'In stock', remove: { inStock: false } })
  const { minPrice: lo, maxPrice: hi } = query
  if (lo !== undefined || hi !== undefined) {
    const label =
      lo !== undefined && hi !== undefined
        ? `${formatPrice(lo)}–${formatPrice(hi)}`
        : hi !== undefined
          ? `Under ${formatPrice(hi)}`
          : `Over ${formatPrice(lo!)}`
    chips.push({
      key: 'price',
      label,
      remove: { minPrice: undefined, maxPrice: undefined },
    })
  }
  return chips
}

/** "Nothing in T-shirts fits size M under $150 in black. Try removing a filter…" */
function noResultsText(title: string, query: CatalogQuery, filterCount: number): string {
  if (filterCount === 0) return 'Try a different word, or browse all products.'
  const parts: string[] = []
  if (query.size?.length) parts.push(`size ${query.size.join(' or ')}`)
  if (query.maxPrice !== undefined) parts.push(`under ${formatPrice(query.maxPrice)}`)
  if (query.minPrice !== undefined) parts.push(`over ${formatPrice(query.minPrice)}`)
  if (query.colour?.length) parts.push(`in ${query.colour.map((c) => c.toLowerCase()).join(' or ')}`)
  if (query.inStock) parts.push('in stock')
  const fits = parts.length ? ` fits ${parts.join(' ')}` : ' matches'
  return `Nothing in ${title}${fits}. Try removing a filter or widening the price range.`
}
