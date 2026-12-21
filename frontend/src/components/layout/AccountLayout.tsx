import type { ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, Heart, LogOut, MapPin, Package, User, type LucideIcon } from 'lucide-react'
import { accountLinks, greeting } from '@/lib/accountLinks'
import { useLogOut } from '@/hooks/useLogOut'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: accountLinks.profile, label: 'Profile & settings', icon: User },
  { to: accountLinks.orders, label: 'My orders', icon: Package },
  { to: accountLinks.addresses, label: 'Address book', icon: MapPin },
  { to: accountLinks.wishlist, label: 'Wishlist', icon: Heart },
]

const navItem =
  'flex min-h-12 items-center gap-3 rounded-md px-3.5 text-[15px] leading-none font-medium text-ink-900 no-underline hover:bg-surface-100'

/** Desktop sidebar ("My account / Hi, name / email" + section links); a "← Account" bar on mobile. */
export default function AccountLayout() {
  const user = useAuthStore((s) => s.user)
  const logOut = useLogOut()
  const { pathname } = useLocation()
  const onHub = pathname === accountLinks.hub
  const inOrder = pathname.startsWith(`${accountLinks.orders}/`)
  const back = inOrder ? { to: accountLinks.orders, label: 'My orders' } : { to: accountLinks.hub, label: 'Account' }

  return (
    <>
      {!onHub && (
        <Link
          to={back.to}
          className="flex min-h-12 items-center gap-2 border-b border-border-200 px-4 text-sm font-semibold text-ink-900 no-underline md:hidden"
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
          {back.label}
        </Link>
      )}
      <main className="mx-auto box-border flex max-w-[1360px] flex-wrap items-start gap-12 px-10 pt-10 pb-24 max-md:flex-col max-md:flex-nowrap max-md:items-stretch max-md:gap-6 max-md:px-4 max-md:pt-6 max-md:pb-10">
        <aside aria-label="Account" className="flex max-w-[260px] min-w-0 flex-[1_1_240px] flex-col gap-6 max-md:hidden">
          <div className="flex flex-col gap-1 px-3.5">
            <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-accent-600 uppercase">My account</span>
            <span className="font-display text-[30px] leading-[1.1] font-semibold">{greeting(user?.name)}</span>
            <span className="text-sm text-ink-600">{user?.email}</span>
          </div>
          <nav aria-label="Account sections" className="flex flex-col gap-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => cn(navItem, isActive && 'bg-surface-100 font-bold')}>
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="h-px bg-border-200" />
          <button type="button" onClick={logOut} className={cn(navItem, 'w-full cursor-pointer border-0 bg-transparent text-left')}>
            <LogOut aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            Log out
          </button>
        </aside>
        <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-7 max-md:flex-none max-md:gap-6">
          <Outlet />
        </div>
      </main>
    </>
  )
}

/** Page title for account pages: 44px desktop, 30px mobile. */
export function AccountHeading({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-[44px] leading-[1.05] font-semibold tracking-[-0.02em] max-md:text-[30px]">{title}</h1>
        {lead && <p className="m-0 text-[15px] leading-[22px] text-ink-600">{lead}</p>}
      </div>
      {children}
    </div>
  )
}

/** Bordered white card with a Bodoni title and an optional lead line. */
export function AccountSection({
  title,
  lead,
  children,
  className,
}: {
  title: string
  lead?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('flex flex-col gap-5 rounded-[20px] border border-border-200 bg-surface-0 p-7 max-md:p-5', className)}>
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.01em]">{title}</h2>
        {lead && <span className="text-sm text-ink-600">{lead}</span>}
      </div>
      {children}
    </section>
  )
}
