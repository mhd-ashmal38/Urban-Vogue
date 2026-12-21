import { useState } from 'react'
import { ArrowRight, Moon, SearchX, Sun } from 'lucide-react'
import { Accordion } from '../components/ui/accordion'
import { Alert } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Breadcrumbs } from '../components/ui/breadcrumbs'
import { Button } from '../components/ui/button'
import { Chip } from '../components/ui/chip'
import EmptyState from '../components/ui/empty-state'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '../components/ui/product-card'
import { QuantityStepper } from '../components/ui/quantity-stepper'
import { Skeleton } from '../components/ui/skeleton'
import { ColourPicker, SizePicker } from '../components/ui/variant-picker'

/**
 * Dev-only gallery of the design-system components (/dev/components).
 * The theme toggle sets data-theme on <html>, so tokens switch light/dark.
 */
export default function ComponentPreview() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const [chips, setChips] = useState(['Size M', 'Black', 'Under $100'])
  const [choice, setChoice] = useState('Newest')
  const [colour, setColour] = useState('Black')
  const [size, setSize] = useState<string | null>('M')
  const [qty, setQty] = useState(1)
  const [saved, setSaved] = useState(false)

  const toggleTheme = () => {
    const next = !dark
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    setDark(next)
  }

  return (
    <div className="min-h-svh bg-surface-0 text-ink-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="m-0 font-display text-[32px] leading-[38px] font-semibold">Components</h1>
          <Button variant="outline" size="control-sm" iconLeft={dark ? Sun : Moon} onClick={toggleTheme}>
            {dark ? 'Light mode' : 'Dark mode'}
          </Button>
        </header>

        <Section title="Button">
          <div className="flex flex-wrap gap-3">
            <Button size="control" iconRight={ArrowRight}>
              Add to bag
            </Button>
            <Button size="control" variant="outline">
              Clear all filters
            </Button>
            <Button size="control" loading loadingText="Adding…">
              Add to bag
            </Button>
          </div>
        </Section>

        <Section title="Badge">
          <div className="flex flex-wrap gap-3">
            <Badge>New</Badge>
            <Badge>Sale</Badge>
            <Badge variant="ink">Members</Badge>
            <Badge variant="soft">Only 2 left</Badge>
          </div>
        </Section>

        <Section title="Chip">
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <Chip key={c} label={c} onRemove={() => setChips(chips.filter((x) => x !== c))} />
            ))}
            {chips.length === 0 && <span className="text-sm text-ink-600">All removed.</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {['Newest', 'Price: low to high', 'Best selling'].map((c) => (
              <Chip key={c} label={c} selected={choice === c} onClick={() => setChoice(c)} />
            ))}
          </div>
        </Section>

        <Section title="Breadcrumbs">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/', hideOnMobile: true },
              { label: 'Topwear', href: '/products?category=topwear' },
              { label: 'T-Shirts', href: '/products?category=topwear&sub=t-shirts' },
              { label: 'Oversized heavyweight tee', hideOnMobile: true },
            ]}
          />
        </Section>

        <Section title="ProductCard">
          <ProductGrid>
            <ProductCard
              href="#"
              name="Oversized heavyweight tee"
              category="T-Shirts"
              price={38}
              badge={{ label: 'New' }}
              colours={['Black', 'White', 'Olive']}
              onWishlistToggle={() => setSaved(!saved)}
              wishlisted={saved}
            />
            <ProductCard
              href="#"
              name="Pleated wide-leg trousers"
              category="Trousers"
              price={84}
              compareAtPrice={110}
              badge={{ label: 'Sale' }}
              colours={['Black', 'Sand', 'Navy', 'Olive', 'Grey', 'Brown']}
              onWishlistToggle={() => {}}
            />
            <ProductCard
              href="#"
              name="Suede runner sneaker"
              category="Sneakers"
              price={112}
              badge={{ label: 'Only 2 left', variant: 'soft' }}
              colours={['Grey']}
            />
            <ProductCardSkeleton />
          </ProductGrid>
        </Section>

        <Section title="VariantPicker">
          <div className="flex max-w-md flex-col gap-6">
            <ColourPicker colours={['Black', 'Bone', 'Olive', 'Oxblood']} value={colour} onChange={setColour} />
            <SizePicker
              sizes={[
                { value: 'XS', disabled: true },
                { value: 'S' },
                { value: 'M' },
                { value: 'L' },
                { value: 'XL' },
                { value: 'XXL', disabled: true },
              ]}
              value={size}
              onChange={setSize}
              labelAction={
                <a href="#size-guide" className="text-label-action font-semibold text-accent-600 no-underline hover:underline">
                  Size guide
                </a>
              }
              hint={
                size === 'L' ? (
                  <span className="font-semibold text-accent-600">Only 2 left in L</span>
                ) : (
                  <span className="text-success-600">In stock — ships in 1–2 business days</span>
                )
              }
            />
          </div>
        </Section>

        <Section title="QuantityStepper">
          <QuantityStepper value={qty} onChange={setQty} max={3} itemLabel="Oversized heavyweight tee" />
        </Section>

        <Section title="Accordion">
          <Accordion
            className="max-w-xl"
            defaultValue="description"
            items={[
              { value: 'description', title: 'Description', content: 'A boxy 280gsm cotton tee with a dropped shoulder.' },
              { value: 'fit', title: 'Size & fit', content: 'Relaxed fit. Take your usual size, or size down for a closer fit.' },
              { value: 'delivery', title: 'Delivery & returns', content: 'Free shipping over $50. Free returns within 30 days.' },
            ]}
          />
        </Section>

        <Section title="EmptyState">
          <EmptyState
            icon={SearchX}
            title="No matches for these filters"
            description="Try removing a filter or widening the price range."
            action={
              <Button variant="outline" size="control">
                Clear all filters
              </Button>
            }
          />
        </Section>

        <Section title="Skeleton">
          <div className="flex max-w-sm flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        </Section>

        <Section title="Alert">
          <Alert tone="error" title="We couldn't load products">
            Check your connection, then try again.
          </Alert>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-border-200 pt-6">
      <h2 className="m-0 text-overline font-bold uppercase text-accent-600">{title}</h2>
      {children}
    </section>
  )
}
