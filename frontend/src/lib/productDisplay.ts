import type { Product } from '@/services/products'
import type { BadgeProps } from '@/components/ui/badge'

const NEW_FOR_DAYS = 30
const LOW_STOCK = 2

/** Units left across every colour and size. */
export function totalStock(product: Product): number {
  return product.variants.reduce(
    (sum, v) => sum + Object.values(v.sizeStock ?? {}).reduce((a, n) => a + n, 0),
    0
  )
}

/** One badge per card: Sale, then Sold out / Only N left, then New. */
export function productBadge(product: Product): { label: string; variant?: BadgeProps['variant'] } | undefined {
  if (product.compareAtPrice != null && Number(product.compareAtPrice) > Number(product.price)) {
    return { label: 'Sale' }
  }
  const stock = totalStock(product)
  if (stock === 0) return { label: 'Sold out', variant: 'soft' }
  if (stock <= LOW_STOCK) return { label: `Only ${stock} left`, variant: 'soft' }
  const ageDays = (Date.now() - new Date(product.createdAt).getTime()) / 86_400_000
  if (ageDays <= NEW_FOR_DAYS) return { label: 'New' }
  return undefined
}

/** Props for ProductCard from an API product. */
export function productCardProps(product: Product) {
  return {
    href: `/products/${product.id}`,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    category: product.category?.name,
    image: product.variants[0]?.images[0],
    colours: product.variants.map((v) => v.color),
    badge: productBadge(product),
  }
}
