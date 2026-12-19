import { Heart } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { discountPercent, formatPrice } from "@/lib/format"
import { swatchFor } from "@/lib/colours"
import { Badge, type BadgeProps } from "./badge"
import { Skeleton } from "./skeleton"

const MAX_DOTS = 4

interface ProductCardProps {
  href: string
  name: string
  price: number | string
  /** Original price when on sale; shows struck through with the discount. */
  compareAtPrice?: number | string | null
  /** Small line above the name, e.g. the subcategory. */
  category?: string
  image?: string
  /** One badge top-left, e.g. { label: "New" }. */
  badge?: { label: string; variant?: BadgeProps["variant"] }
  /** Available colour names; shows up to 4 dots, then "+N". */
  colours?: string[]
  /** Shows the heart button when given. */
  onWishlistToggle?: () => void
  wishlisted?: boolean
  className?: string
}

/** One product in a grid. Name is the link; the image well is 4:5. */
function ProductCard({
  href,
  name,
  price,
  compareAtPrice,
  category,
  image,
  badge,
  colours = [],
  onWishlistToggle,
  wishlisted = false,
  className,
}: ProductCardProps) {
  const onSale = compareAtPrice != null && Number(compareAtPrice) > Number(price)
  const extra = colours.length - MAX_DOTS

  return (
    <article className={cn("group relative flex flex-col gap-3", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface-100">
        {image && (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
        {badge && (
          <Badge variant={badge.variant} className="absolute top-3 left-3">
            {badge.label}
          </Badge>
        )}
        {onWishlistToggle && (
          <button
            type="button"
            aria-label={`${wishlisted ? "Remove" : "Save"} ${name} ${wishlisted ? "from" : "to"} wishlist`}
            aria-pressed={wishlisted}
            onClick={onWishlistToggle}
            className="absolute top-2.5 right-2.5 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-surface-0 text-ink-900"
          >
            <Heart aria-hidden="true" strokeWidth={1.75} className={cn("size-[18px]", wishlisted && "fill-current")} />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        {category && <span className="text-xs font-medium text-ink-600">{category}</span>}
        {/* The stretched link makes the whole card clickable; the heart sits above it. */}
        <Link
          to={href}
          className="text-[15px] leading-[22px] font-semibold text-ink-900 no-underline after:absolute after:inset-0 hover:underline"
        >
          {name}
        </Link>
        <p className="m-0 flex flex-wrap items-baseline gap-2 text-[15px] leading-[22px] font-semibold text-ink-900">
          <span>
            {onSale && <span className="sr-only">Now </span>}
            {formatPrice(price)}
          </span>
          {onSale && (
            <>
              <s className="font-normal text-ink-600">
                <span className="sr-only">Was </span>
                {formatPrice(compareAtPrice)}
              </s>
              <span className="font-bold text-accent-600">−{discountPercent(compareAtPrice, price)}%</span>
            </>
          )}
        </p>
        {colours.length > 0 && (
          <div className="flex items-center gap-1.5" aria-label={`${colours.length} colours: ${colours.join(", ")}`}>
            {colours.slice(0, MAX_DOTS).map((c) => (
              <span
                key={c}
                aria-hidden="true"
                className="size-3.5 rounded-full shadow-[inset_0_0_0_1px_var(--border-control)]"
                style={{ backgroundColor: swatchFor(c) }}
              />
            ))}
            {extra > 0 && (
              <span aria-hidden="true" className="text-xs font-medium text-ink-600">
                +{extra}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

/** Same shape as ProductCard (image well + three bars) so nothing jumps on load. */
function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Skeleton className="aspect-[4/5] w-full rounded-lg" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
      </div>
    </div>
  )
}

/** Desktop: auto-fill columns ≥240px with 24px gaps. Mobile: 2 columns, 12px gaps. */
function ProductGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] md:gap-6", className)}
      {...props}
    />
  )
}

export { ProductCard, ProductCardSkeleton, ProductGrid }
export type { ProductCardProps }
