import { Outlet } from 'react-router-dom'
import Navbar from '../Navbar'

/**
 * Store and admin pages. Locked to the light theme until they are moved onto
 * the design tokens; the auth screens follow the system theme.
 */
export default function MainLayout() {
  return (
    <div data-theme="light" className="min-h-screen bg-surface-0 text-ink-900 [color-scheme:light]">
      <Navbar />
      <Outlet />
    </div>
  )
}
