import { Fragment } from "react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

interface Crumb {
  label: string
  /** Omit on the last crumb (the current page). */
  href?: string
  /** Hide below the md breakpoint, e.g. Home and the product name. */
  hideOnMobile?: boolean
}

/** Home / Category / Subcategory / Product. The last crumb is the current page. */
function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-[13px] leading-5">
        {items.map((item, i) => {
          const last = i === items.length - 1
          const hide = item.hideOnMobile ? "max-md:hidden" : ""
          // Drop the separator with its crumb: after a hidden crumb, or before a hidden last crumb.
          const nextHiddenLast = i + 1 === items.length - 1 && items[i + 1].hideOnMobile
          const sepHide = item.hideOnMobile || nextHiddenLast ? "max-md:hidden" : ""
          return (
            <Fragment key={`${item.label}-${i}`}>
              <li className={cn("flex", hide)}>
                {last || !item.href ? (
                  <span aria-current={last ? "page" : undefined} className="font-semibold text-ink-900">
                    {item.label}
                  </span>
                ) : (
                  <Link to={item.href} className="text-ink-600 no-underline hover:text-ink-900 hover:underline">
                    {item.label}
                  </Link>
                )}
              </li>
              {!last && (
                <li aria-hidden="true" className={cn("text-ink-500", sepHide)}>
                  /
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

export { Breadcrumbs }
export type { Crumb }
