import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { swatchFor } from '@/lib/colours'
import type { CatalogFacets, CatalogQuery, CatalogSort } from '@/services/products'
import { Checkbox } from '@/components/ui/checkbox'
import { Chip } from '@/components/ui/chip'
import { SORT_LABELS } from './useCatalogParams'

interface FilterPanelProps {
  query: CatalogQuery
  facets: CatalogFacets | null
  update: (changes: Partial<CatalogQuery>) => void
  /** Sheet only: show the "Sort by" chips at the top. */
  showSort?: boolean
  /** Prefix for input ids, so sidebar and sheet can both mount. */
  idPrefix: string
}

const toggle = (list: string[] = [], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

/** Category, Price, Size, Colour and Availability groups; changes apply at once. */
export default function FilterPanel({ query, facets, update, showSort, idPrefix }: FilterPanelProps) {
  const subs = facets?.subcategories ?? []

  return (
    <div>
      {showSort && (
        <div className="flex flex-col gap-3 border-b border-border-200 pt-5 pb-4">
          <span className="text-[15px] leading-[22px] font-bold">Sort by</span>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SORT_LABELS) as CatalogSort[]).map((s) => (
              <Chip key={s} label={SORT_LABELS[s].short} selected={query.sort === s} onClick={() => update({ sort: s })} />
            ))}
          </div>
        </div>
      )}

      {subs.length > 0 && (
        <FilterGroup title="Category">
          {subs.map((s) => (
            <div key={s.slug} className="py-1.5">
              <Checkbox
                id={`${idPrefix}-sub-${s.slug}`}
                label={s.name}
                trailing={s.count}
                checked={query.sub?.includes(s.slug) ?? false}
                onChange={() => update({ sub: toggle(query.sub, s.slug) })}
              />
            </div>
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Price">
        <PriceRange
          // Remount when the URL changes from outside (chip removed, Clear all).
          key={`${query.minPrice ?? ''}-${query.maxPrice ?? ''}`}
          idPrefix={idPrefix}
          min={query.minPrice}
          max={query.maxPrice}
          placeholder={facets?.price}
          onApply={(minPrice, maxPrice) => update({ minPrice, maxPrice })}
        />
      </FilterGroup>

      {(facets?.sizes.length ?? 0) > 0 && (
        <FilterGroup title="Size">
          <div className="grid grid-cols-3 gap-2">
            {facets!.sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={query.size?.includes(size) ?? false}
                onClick={() => update({ size: toggle(query.size, size) })}
                className="h-11 cursor-pointer rounded-md border border-border-control bg-surface-0 text-sm leading-none font-semibold text-ink-900 aria-pressed:border-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-on-brand"
              >
                {size}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {(facets?.colours.length ?? 0) > 0 && (
        <FilterGroup title="Colour">
          <div className="flex flex-wrap gap-2.5">
            {facets!.colours.map((c) => {
              const on = query.colour?.includes(c) ?? false
              return (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  aria-pressed={on}
                  title={c}
                  onClick={() => update({ colour: toggle(query.colour, c) })}
                  className={cn(
                    'size-9 cursor-pointer rounded-full border-0 p-0',
                    on
                      ? 'shadow-[inset_0_0_0_1px_var(--border-control),0_0_0_2px_var(--surface-0),0_0_0_4px_var(--ink-900)]'
                      : 'shadow-[inset_0_0_0_1px_var(--border-control)]',
                  )}
                  style={{ backgroundColor: swatchFor(c) }}
                />
              )
            })}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Availability">
        <div className="py-1.5">
          <Checkbox
            id={`${idPrefix}-in-stock`}
            label="In stock only"
            checked={query.inStock ?? false}
            onChange={(e) => update({ inStock: e.target.checked })}
          />
        </div>
      </FilterGroup>
    </div>
  )
}

/** Collapsible group with a 15px bold header and a hairline under it. */
function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  const id = `filter-${title.toLowerCase()}`
  return (
    <div className="flex flex-col gap-3 border-b border-border-200 py-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-[15px] leading-[22px] font-bold text-ink-900"
      >
        {title}
        <ChevronDown aria-hidden="true" strokeWidth={1.75} className={cn('size-[18px]', !open && '-rotate-90')} />
      </button>
      <div id={id} hidden={!open} className="flex flex-col gap-3">
        {children}
      </div>
    </div>
  )
}

/** Min / max inputs; applied on blur or Enter so typing doesn't refetch every key. */
function PriceRange({
  idPrefix,
  min,
  max,
  placeholder,
  onApply,
}: {
  idPrefix: string
  min?: number
  max?: number
  placeholder?: { min: number; max: number }
  onApply: (min?: number, max?: number) => void
}) {
  const [lo, setLo] = useState(min?.toString() ?? '')
  const [hi, setHi] = useState(max?.toString() ?? '')
  const parse = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Number(v)))
  const apply = () => {
    const a = parse(lo)
    const b = parse(hi)
    if (a === min && b === max) return
    // Swap a reversed range rather than showing nothing.
    if (a !== undefined && b !== undefined && a > b) onApply(b, a)
    else onApply(a, b)
  }
  const field =
    'box-border h-11 w-full rounded-md border border-border-control bg-surface-0 px-3 text-base text-ink-900 placeholder:text-ink-500'
  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        {
          id: 'min',
          label: 'Min',
          value: lo,
          set: setLo,
          ph: placeholder?.min,
        },
        {
          id: 'max',
          label: 'Max',
          value: hi,
          set: setHi,
          ph: placeholder?.max,
        },
      ].map((f) => (
        <label key={f.id} htmlFor={`${idPrefix}-price-${f.id}`} className="flex flex-col gap-1.5 text-xs font-medium text-ink-600">
          {f.label}
          <input
            id={`${idPrefix}-price-${f.id}`}
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={f.ph !== undefined ? `$${f.ph}` : undefined}
            value={f.value}
            onChange={(e) => f.set(e.target.value)}
            onBlur={apply}
            onKeyDown={(e) => {
              if (e.key === 'Enter') apply()
            }}
            className={field}
          />
        </label>
      ))}
    </div>
  )
}
