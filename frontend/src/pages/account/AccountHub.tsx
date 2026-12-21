import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ChevronRight, CircleHelp, Heart, LogOut, MapPin, Package, User, type LucideIcon } from 'lucide-react'
import { accountApi } from '@/services/account'
import { orderApi, type Order } from '@/services/orders'
import { useAuthStore } from '@/store/authStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { useDeliveryOptions } from '@/hooks/useDeliveryOptions'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { useLogOut } from '@/hooks/useLogOut'
import { accountLinks, greeting } from '@/lib/accountLinks'
import { formatMoney } from '@/lib/format'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import { STATUS_LABEL, STATUS_TONE, matchesFilter, orderCode, orderItemImage, orderProgressNote } from '@/lib/order'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusPill } from '@/components/ui/status-pill'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Mobile account home: latest order and links to each section. Desktop goes straight to Profile. */
export default function AccountHub() {
  const isDesktop = useIsDesktop()
  if (isDesktop) return <Navigate to={accountLinks.profile} replace />
  return <Hub />
}

function Hub() {
  const user = useAuthStore((s) => s.user)
  const wishlistCount = useWishlistStore((s) => s.ids.length)
  const delivery = useDeliveryOptions()
  const logOut = useLogOut()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [addressCount, setAddressCount] = useState<number | null>(null)

  useEffect(() => {
    let live = true
    orderApi
      .getUserOrders()
      .then((o) => live && setOrders(o))
      .catch(() => live && setOrders([]))
    accountApi
      .listAddresses()
      .then((a) => live && setAddressCount(a.length))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])

  const latest = orders?.[0]
  const active = orders?.filter((o) => matchesFilter(o, 'active')).length

  const rows: { to: string; label: string; detail?: string; icon: LucideIcon; external?: boolean }[] = [
    {
      to: accountLinks.orders,
      label: 'My orders',
      detail: active === undefined ? undefined : active ? `${active} in progress` : plural(orders!.length, 'order', 'orders'),
      icon: Package,
    },
    { to: accountLinks.wishlist, label: 'Wishlist', detail: plural(wishlistCount, 'saved piece', 'saved pieces'), icon: Heart },
    {
      to: accountLinks.addresses,
      label: 'Address book',
      detail: addressCount === null ? undefined : plural(addressCount, 'address', 'addresses'),
      icon: MapPin,
    },
    { to: accountLinks.profile, label: 'Profile & settings', detail: 'Details, password, emails', icon: User },
    { to: LEGAL_LINKS.help, label: 'Help', detail: 'Shipping, returns, contact', icon: CircleHelp, external: true },
  ]

  return (
    <>
      <div className="flex flex-col gap-1">
        <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-accent-600 uppercase">My account</span>
        <h1 className="m-0 font-display text-[36px] leading-[1.05] font-semibold tracking-[-0.02em]">{greeting(user?.name)}</h1>
        <span className="text-sm text-ink-600">{user?.email}</span>
      </div>

      {!orders ? (
        <Skeleton className="h-[138px] rounded-[16px]" />
      ) : (
        latest && (
          <Link
            to={accountLinks.order(orderCode(latest))}
            className="flex flex-col gap-3 rounded-[16px] border border-border-200 bg-surface-50 p-[18px] text-ink-900 no-underline"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] leading-4 font-bold tracking-[0.08em] text-accent-600 uppercase">Latest order</span>
              <StatusPill tone={STATUS_TONE[latest.status]}>{STATUS_LABEL[latest.status]}</StatusPill>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                {latest.items.slice(0, 2).map((item) => {
                  const src = orderItemImage(item)
                  return (
                    <div key={item.id} className="h-15 w-12 flex-none overflow-hidden rounded-[8px] bg-surface-100">
                      {src && <img src={src} alt="" className="size-full object-cover" />}
                    </div>
                  )
                })}
              </div>
              <div className="flex flex-1 flex-col">
                <span className="text-[15px] leading-[22px] font-bold">
                  {orderCode(latest)} · {formatMoney(latest.total)}
                </span>
                <span className="text-[13px] leading-[18px] text-ink-600">{orderProgressNote(latest, delivery?.options)}</span>
              </div>
            </div>
          </Link>
        )
      )}

      <nav aria-label="Account sections" className="flex flex-col">
        {rows.map(({ to, label, detail, icon: Icon, external }) => {
          const content = (
            <>
              <span className="grid size-11 flex-none place-items-center rounded-md bg-surface-100">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-base leading-[22px] font-semibold">{label}</span>
                {detail && <span className="text-[13px] leading-[18px] text-ink-600">{detail}</span>}
              </span>
              <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-[18px] text-ink-600" />
            </>
          )
          const cls = 'flex min-h-[68px] items-center gap-3.5 border-b border-border-200 px-1 text-ink-900 no-underline'
          return external ? (
            <a key={label} href={to} className={cls}>
              {content}
            </a>
          ) : (
            <Link key={label} to={to} className={cls}>
              {content}
            </Link>
          )
        })}
      </nav>

      <button
        type="button"
        onClick={logOut}
        className="flex h-control-md cursor-pointer items-center justify-center gap-2 rounded-md border border-border-control bg-surface-0 text-[15px] font-semibold text-ink-900"
      >
        <LogOut aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
        Log out
      </button>
    </>
  )
}
