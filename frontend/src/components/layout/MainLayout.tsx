import { Outlet, useLocation } from 'react-router-dom'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'

/**
 * Shop and admin pages: promo strip + header, page, footer. Locked to the
 * light theme until every page in it is on the design tokens; the admin area
 * skips the shop footer.
 */
export default function MainLayout() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')
  return (
    <div data-theme="light" className="flex min-h-screen flex-col bg-surface-0 text-ink-900 [color-scheme:light]">
      <SiteHeader />
      <div className="flex-1">
        <Outlet />
      </div>
      {!isAdmin && <SiteFooter />}
    </div>
  )
}
