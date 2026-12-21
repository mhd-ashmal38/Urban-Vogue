import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

/**
 * Wraps the auth screens: someone already signed in is sent to the store.
 * Auth state is read once on entry, so a successful login on these screens
 * finishes its own redirect instead of being bounced here.
 */
export default function GuestRoute() {
  const user = useAuthStore((state) => state.user)
  const [signedInOnEntry] = useState(() => useAuthStore.getState().isAuthenticated)

  if (signedInOnEntry) {
    return <Navigate to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/home'} replace />
  }

  return <Outlet />
}
