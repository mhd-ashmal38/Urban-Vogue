import { accountLinks } from '@/lib/accountLinks'
import { useWishlistStore } from '@/store/wishlistStore'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { shopLinks } from '@/lib/shopLinks'
import { useCategoryTree } from '@/hooks/useCategoryTree'
import type { CategoryGroup } from '@/services/products'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { signOut } from '@/services/auth'
import Wordmark from './Wordmark'
import { CountBubble, IconButton, IconLink } from './IconLink'

/**
 * Editorial cards in the mega menu, per group. Topwear's copy is from the
 * mockup; groups without an entry get "New in" and "Best sellers" cards.
 */
const MENU_FEATURES: Record<string, { eyebrow: string; title: string; to: (g: string) => string }[]> = {
  topwear: [
    { eyebrow: 'New in', title: 'The heavyweight tee edit', to: (g) => shopLinks.sub(g, 't-shirts') },
    { eyebrow: 'Layering', title: 'Jackets for the in-between', to: (g) => shopLinks.sub(g, 'jackets') },
  ],
}
const featuresFor = (group: CategoryGroup) =>
  MENU_FEATURES[group.slug] ?? [
    { eyebrow: 'New in', title: `New ${group.name.toLowerCase()}`, to: (g: string) => `${shopLinks.group(g)}&sort=newest` },
    { eyebrow: 'Best sellers', title: `Most-loved ${group.name.toLowerCase()}`, to: (g: string) => `${shopLinks.group(g)}&sort=best-selling` },
  ]
/** Tints for the feature image wells, as in the mockup. */
const FEATURE_TINTS = ['bg-brand-100', 'bg-accent-100']

/** Promo strip, header with mega menu and search, and the mobile bar and menu. */
export default function SiteHeader() {
  const groups = useCategoryTree()
  const bagCount = useCartStore((s) => s.getTotalItems())
  const wishlistCount = useWishlistStore((s) => s.ids.length)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Close menus on navigation (reset during render, not in an effect).
  const [lastLocation, setLastLocation] = useState(location.key)
  if (lastLocation !== location.key) {
    setLastLocation(location.key)
    setOpenGroup(null)
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    setMenuOpen(false)
    await signOut()
    navigate('/login')
  }

  const bagLabel = `Bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`
  const wishlistLabel = `Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`

  return (
    <>
      <p className="m-0 bg-brand-600 px-4 py-2 text-center text-xs font-medium text-on-brand md:py-2.5 md:text-[13px] md:leading-[18px]">
        Free shipping on orders over $50
        <span className="max-md:hidden">
          {' · '}
          <Link to={shopLinks.newIn} className="font-bold text-on-brand underline">
            Shop new in
          </Link>
        </span>
      </p>

      {/* Desktop */}
      <header
        className="relative z-30 border-b border-border-200 bg-surface-0 max-md:hidden"
        onMouseLeave={() => setOpenGroup(null)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpenGroup(null)
        }}
      >
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-8 px-10 py-3">
          <Link to="/" aria-label="Urban Vogue home" className="no-underline">
            <Wordmark className="text-lg leading-none" />
          </Link>

          <nav aria-label="Main">
            <ul className="m-0 flex list-none flex-wrap gap-6 p-0">
              {groups.map((group) => {
                const open = openGroup === group.slug
                const panelId = `mega-${group.slug}`
                return (
                  <li key={group.id} onMouseEnter={() => setOpenGroup(group.slug)}>
                    <div
                      className={cn(
                        'flex h-11 items-center gap-1 border-b-2 border-transparent px-1',
                        open && 'border-ink-900'
                      )}
                    >
                      <Link
                        to={shopLinks.group(group.slug)}
                        className="text-[15px] leading-none font-semibold text-ink-900 no-underline"
                        onFocus={() => setOpenGroup(group.slug)}
                      >
                        {group.name}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-label={`${group.name} categories`}
                        onClick={() => setOpenGroup(open ? null : group.slug)}
                        className="grid size-6 cursor-pointer place-items-center border-0 bg-transparent p-0 text-ink-900"
                      >
                        <ChevronDown
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className={cn('size-4 transition-transform motion-reduce:transition-none', open && 'rotate-180')}
                        />
                      </button>
                    </div>

                    {/* Positioned against the header, so it spans the full width. */}
                    <div
                      id={panelId}
                      hidden={!open}
                      className="absolute inset-x-0 top-full z-20 border-t border-border-200 bg-surface-0 shadow-lg"
                    >
                      <div className="mx-auto grid max-w-[1360px] grid-cols-[220px_1fr_1fr] gap-10 px-10 py-8">
                        <div className="flex flex-col gap-3">
                          <span className="text-overline font-bold uppercase text-accent-600">{group.name}</span>
                          <Link to={shopLinks.group(group.slug)} className="text-[15px] leading-[22px] text-ink-900 no-underline hover:underline">
                            All {group.name.toLowerCase()}
                          </Link>
                          {group.children.map((sub) => (
                            <Link
                              key={sub.id}
                              to={shopLinks.sub(group.slug, sub.slug)}
                              className="text-[15px] leading-[22px] text-ink-900 no-underline hover:underline"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                        {featuresFor(group).map((f, i) => (
                          <Link
                            key={f.title}
                            to={f.to(group.slug)}
                            className="grid grid-cols-[140px_1fr] items-center gap-5 text-ink-900 no-underline"
                          >
                            <span aria-hidden="true" className={cn('h-40 w-full rounded-md', FEATURE_TINTS[i % 2])} />
                            <span className="flex flex-col gap-1.5">
                              <span className="text-overline font-bold uppercase text-accent-600">{f.eyebrow}</span>
                              <span className="font-display text-[22px] leading-[1.15] font-semibold">{f.title}</span>
                              <span className="text-sm font-semibold text-accent-600">Shop now →</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex flex-[1_1_200px] items-center justify-end gap-1">
            <SearchField
              className="mr-2 max-w-70"
              placeholder="Search tees, trousers, sneakers…"
              inputClassName="h-11 rounded-full border-border-200 bg-surface-100 text-[15px]"
            />
            <AccountMenu isAuthenticated={isAuthenticated} onLogout={handleLogout} />
            <IconLink to="/wishlist" label={wishlistLabel}>
              <Heart aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
              <CountBubble count={wishlistCount} />
            </IconLink>
            <IconLink to="/cart" label={bagLabel}>
              <ShoppingBag aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
              <CountBubble count={bagCount} />
            </IconLink>
          </div>
        </div>
      </header>

      {/* Mobile */}
      <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-border-200 bg-surface-0 px-2 md:hidden">
        <div className="flex">
          <IconButton label="Open menu" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
            <Menu aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
          </IconButton>
          <IconButton label="Search" onClick={() => setMenuOpen(true)}>
            <Search aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
          </IconButton>
        </div>
        <Link to="/" aria-label="Urban Vogue home" className="no-underline">
          <Wordmark className="text-[15px] leading-none" />
        </Link>
        <div className="flex">
          <IconLink to="/wishlist" label={wishlistLabel}>
            <Heart aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
            <CountBubble count={wishlistCount} />
          </IconLink>
          <IconLink to="/cart" label={bagLabel}>
            <ShoppingBag aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
            <CountBubble count={bagCount} />
          </IconLink>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        groups={groups}
        isAuthenticated={isAuthenticated}
        onLogout={handleLogout}
      />
    </>
  )
}

/** Search box; submitting opens the product list filtered by the query. */
function SearchField({
  className,
  inputClassName,
  placeholder,
  autoFocus,
}: {
  className?: string
  inputClassName?: string
  placeholder: string
  autoFocus?: boolean
}) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    if (term) navigate(shopLinks.search(term))
  }
  return (
    <form role="search" onSubmit={submit} className={cn('relative flex w-full items-center', className)}>
      <Search aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute left-3.5 size-[18px] text-ink-500" />
      <input
        type="search"
        aria-label="Search products"
        placeholder={placeholder}
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        className={cn(
          'box-border w-full border border-solid pr-3.5 pl-[42px] text-ink-900 placeholder:text-ink-500',
          inputClassName
        )}
      />
    </form>
  )
}

/** Account icon: log-in link for guests; for members a small menu with log out. */
function AccountMenu({ isAuthenticated, onLogout }: { isAuthenticated: boolean; onLogout: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isAdmin = useAuthStore((s) => s.user?.role === 'ADMIN')

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  if (!isAuthenticated) {
    return (
      <IconLink to="/login" label="Account">
        <User aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
      </IconLink>
    )
  }

  const item = 'flex min-h-11 items-center gap-3 px-4 text-sm font-medium text-ink-900 no-underline hover:bg-surface-50'
  return (
    <div
      ref={ref}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <IconButton label="Account" aria-expanded={open} aria-controls="account-menu" onClick={() => setOpen(!open)}>
        <User aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
      </IconButton>
      <div
        id="account-menu"
        hidden={!open}
        className="absolute top-full right-0 z-40 mt-2 w-52 overflow-hidden rounded-md border border-border-200 bg-surface-0 py-1 shadow-lg"
      >
        <Link to={accountLinks.profile} className={item}>
          <User aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          Profile
        </Link>
        <Link to={accountLinks.orders} className={item}>
          <Package aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          My orders
        </Link>
        {isAdmin && (
          <Link to="/admin/dashboard" className={item}>
            <Package aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            Admin dashboard
          </Link>
        )}
        <button type="button" onClick={onLogout} className={cn(item, 'w-full cursor-pointer border-0 bg-transparent text-left')}>
          <LogOut aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          Log out
        </button>
      </div>
    </div>
  )
}

/** Full-screen mobile menu: search, groups as accordions, account links. */
function MobileMenu({
  open,
  onOpenChange,
  groups,
  isAuthenticated,
  onLogout,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: CategoryGroup[]
  isAuthenticated: boolean
  onLogout: () => void
}) {
  // undefined = not touched yet: the first group starts open, as in the mockup.
  const [touched, setTouched] = useState<string | null | undefined>(undefined)
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) setTouched(undefined)
  }
  const expanded = touched === undefined ? (groups[0]?.slug ?? null) : touched
  const setExpanded = setTouched

  const row = 'flex min-h-12 items-center gap-3 text-[15px] leading-none font-medium text-ink-900 no-underline'
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-surface-0 text-ink-900 md:hidden">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Description className="sr-only">Shop categories, search and your account.</Dialog.Description>
          <div className="flex h-15 flex-none items-center justify-between border-b border-border-200 pr-2 pl-4">
            <Wordmark className="text-[15px] leading-none" />
            <Dialog.Close asChild>
              <IconButton label="Close menu">
                <X aria-hidden="true" strokeWidth={1.75} className="size-[22px]" />
              </IconButton>
            </Dialog.Close>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            <SearchField
              placeholder="Search Urban Vogue"
              inputClassName="h-12 rounded-md border-border-control bg-surface-0 text-base"
            />
            <nav aria-label="Main">
              {groups.map((group) => {
                const isOpen = expanded === group.slug
                const id = `mobile-${group.slug}`
                return (
                  <div key={group.id} className="border-b border-border-200">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={id}
                      onClick={() => setExpanded(isOpen ? null : group.slug)}
                      className="flex min-h-15 w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 font-display text-[22px] leading-none font-semibold text-ink-900"
                    >
                      {group.name}
                      {isOpen ? (
                        <Minus aria-hidden="true" strokeWidth={1.75} className="size-5" />
                      ) : (
                        <Plus aria-hidden="true" strokeWidth={1.75} className="size-5" />
                      )}
                    </button>
                    <div id={id} hidden={!isOpen} className="flex flex-col pb-4">
                      <Link to={shopLinks.group(group.slug)} className="flex min-h-11 items-center text-base text-ink-900 no-underline">
                        All {group.name.toLowerCase()}
                      </Link>
                      {group.children.map((sub) => (
                        <Link
                          key={sub.id}
                          to={shopLinks.sub(group.slug, sub.slug)}
                          className="flex min-h-11 items-center text-base text-ink-900 no-underline"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              })}
            </nav>
            <div className="flex flex-col">
              <Link to={accountLinks.wishlist} className={row}>
                <Heart aria-hidden="true" strokeWidth={1.75} className="size-5" />
                Wishlist
              </Link>
              <Link to={accountLinks.orders} className={row}>
                <Package aria-hidden="true" strokeWidth={1.75} className="size-5" />
                My orders
              </Link>
              <Link to={isAuthenticated ? accountLinks.hub : '/login'} className={row}>
                <User aria-hidden="true" strokeWidth={1.75} className="size-5" />
                Account
              </Link>
            </div>
          </div>

          <div className="grid flex-none grid-cols-2 gap-3 border-t border-border-200 p-4">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onLogout}
                className="col-span-2 flex h-control-md cursor-pointer items-center justify-center gap-2 rounded-md border border-border-control bg-surface-0 text-[15px] font-semibold text-ink-900"
              >
                <LogOut aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
                Log out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex h-control-md items-center justify-center rounded-md bg-brand-600 text-[15px] font-semibold text-on-brand no-underline"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="flex h-control-md items-center justify-center rounded-md border border-border-control text-[15px] font-semibold text-ink-900 no-underline"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
