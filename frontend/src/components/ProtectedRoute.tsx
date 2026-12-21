import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'USER' | 'ADMIN'
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const role = useAuthStore((state) => state.user?.role)

  if (!isAuthenticated) {
    // Remember where they were going so login can send them back
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/home" replace />
  }

  return <>{children}</>
}
