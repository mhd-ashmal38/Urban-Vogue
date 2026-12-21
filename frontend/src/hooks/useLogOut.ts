import { useNavigate } from 'react-router-dom'
import { signOut } from '@/services/auth'

/** Sign out, then go to the login page. */
export function useLogOut() {
  const navigate = useNavigate()
  return async () => {
    await signOut()
    navigate('/login', { replace: true })
  }
}
