import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CatalogQuery, CatalogSort } from '@/services/products'

const SORTS: CatalogSort[] = ['newest', 'price-asc', 'price-desc', 'best-selling']
const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])
const num = (v: string | null) => (v !== null && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined)

/** Filters and sort live in the URL, so nav links and the back button work. */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams()

  const query = useMemo<CatalogQuery>(() => {
    const sort = params.get('sort') as CatalogSort | null
    return {
      q: params.get('q') ?? undefined,
      category: params.get('category') ?? undefined,
      sub: list(params.get('sub')),
      minPrice: num(params.get('minPrice')),
      maxPrice: num(params.get('maxPrice')),
      size: list(params.get('size')),
      colour: list(params.get('colour')),
      inStock: params.get('inStock') === 'true',
      sort: sort && SORTS.includes(sort) ? sort : 'newest',
    }
  }, [params])

  /** Merge changes into the URL; empty values are removed. */
  const update = useCallback(
    (changes: Partial<CatalogQuery>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(changes)) {
            const empty =
              value === undefined || value === '' || value === false || (Array.isArray(value) && value.length === 0)
            if (empty || (key === 'sort' && value === 'newest')) next.delete(key)
            else next.set(key, Array.isArray(value) ? value.join(',') : String(value))
          }
          return next
        },
        { replace: false }
      )
    },
    [setParams]
  )

  /** Drop every filter but keep the category, search and sort. */
  const clearFilters = useCallback(
    () => update({ sub: [], minPrice: undefined, maxPrice: undefined, size: [], colour: [], inStock: false }),
    [update]
  )

  const filterCount =
    (query.sub?.length ?? 0) +
    (query.size?.length ?? 0) +
    (query.colour?.length ?? 0) +
    (query.inStock ? 1 : 0) +
    (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0)

  return { query, update, clearFilters, filterCount, key: params.toString() }
}

export const SORT_LABELS: Record<CatalogSort, { long: string; short: string }> = {
  newest: { long: 'Newest', short: 'Newest' },
  'price-asc': { long: 'Price: low to high', short: 'Price ↑' },
  'price-desc': { long: 'Price: high to low', short: 'Price ↓' },
  'best-selling': { long: 'Best selling', short: 'Best selling' },
}
