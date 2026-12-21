import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { useCartStore } from './cartStore'
import { useWishlistStore } from './wishlistStore'

const REMEMBER_KEY = 'auth-remember'

/**
 * "Keep me signed in": remembered sessions live in localStorage and survive a
 * browser restart; others live in sessionStorage and end with the tab.
 */
const authStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name, value) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== 'false'
    const [target, other] = remember
      ? [localStorage, sessionStorage]
      : [sessionStorage, localStorage]
    target.setItem(name, value)
    other.removeItem(name)
  },
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

// Define the User type (matches your backend User model)
export interface User {
  id: string
  name: string | null
  email: string
  role: 'USER' | 'ADMIN'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Define the AuthStore interface
interface AuthStore {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: User, accessToken: string, refreshToken: string, remember?: boolean) => void
  setToken: (accessToken: string, refreshToken: string) => void
  logout: () => void
  setUser: (user: User) => void
  hasRole: (role: 'USER' | 'ADMIN') => boolean
}

// Create the auth store with persistence
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      // Set user and both tokens after successful login/register
      setAuth: (user, accessToken, refreshToken, remember = true) => {
        localStorage.setItem(REMEMBER_KEY, String(remember))
        set({
          user,
          token: accessToken,
          refreshToken,
          isAuthenticated: true,
        })
        // Fetch user's cart from backend (only for non-admin users)
        if (user.role !== 'ADMIN') {
          useCartStore.getState().fetchCart()
          void useWishlistStore.getState().sync().catch(() => undefined)
        }
      },

      // Update tokens only (called after token refresh)
      setToken: (accessToken, refreshToken) =>
        set({
          token: accessToken,
          refreshToken,
        }),

      // Clear everything on logout
      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        })
        // Clear cart on logout
        useCartStore.getState().clearCart()
        useWishlistStore.getState().reset()
      },

      // Update user data (e.g., after profile update)
      setUser: (user) =>
        set({
          user,
        }),

      // Check if user has a specific role
      hasRole: (role) => {
        const user = get().user;
        return user?.role === role;
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => authStorage),
    }
  )
)
