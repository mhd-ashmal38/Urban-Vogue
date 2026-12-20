import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { accountApi, type WishlistItem } from '@/services/account'
import { useAuthStore } from './authStore'

interface SavedVariant {
  color?: string
  size?: string
}

interface LocalItem extends SavedVariant {
  productId: string
}

interface WishlistStore {
  /** Saved product IDs: the server's list when logged in, this device's otherwise. */
  ids: string[]
  /** Items saved on this device while logged out. */
  local: LocalItem[]
  /** Full items from the server; null until loaded or when logged out. */
  items: WishlistItem[] | null
  has: (id: string) => boolean
  toggle: (id: string, variant?: SavedVariant) => Promise<void>
  remove: (id: string) => Promise<void>
  setNotify: (id: string, notify: boolean) => Promise<void>
  /** Load the server list, first adding anything saved on this device. */
  sync: () => Promise<void>
  /** Forget the server list (on log out). */
  reset: () => void
}

const isLoggedIn = () => useAuthStore.getState().isAuthenticated

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => {
      const fromServer = (items: WishlistItem[]) => set({ items, ids: items.map((i) => i.productId) })

      return {
        ids: [],
        local: [],
        items: null,
        has: (id) => get().ids.includes(id),

        toggle: async (id, variant = {}) => {
          if (get().has(id)) return get().remove(id)
          if (!isLoggedIn()) {
            set((s) => ({ local: [...s.local, { productId: id, ...variant }], ids: [...s.ids, id] }))
            return
          }
          set((s) => ({ ids: [...s.ids, id] }))
          try {
            fromServer(await accountApi.saveWishlistItem(id, variant))
          } catch {
            set((s) => ({ ids: s.ids.filter((x) => x !== id) }))
          }
        },

        remove: async (id) => {
          if (!isLoggedIn()) {
            set((s) => ({ local: s.local.filter((i) => i.productId !== id), ids: s.ids.filter((x) => x !== id) }))
            return
          }
          const before = get().ids
          set({ ids: before.filter((x) => x !== id) })
          try {
            fromServer(await accountApi.removeWishlistItem(id))
          } catch {
            set({ ids: before })
          }
        },

        setNotify: async (id, notify) => {
          fromServer(await accountApi.setWishlistNotify(id, notify))
        },

        sync: async () => {
          if (!isLoggedIn()) {
            set((s) => ({ items: null, ids: s.local.map((i) => i.productId) }))
            return
          }
          const { local } = get()
          const items = local.length ? await accountApi.mergeWishlist(local) : await accountApi.listWishlist()
          set({ local: [] })
          fromServer(items)
        },

        reset: () => set((s) => ({ items: null, ids: s.local.map((i) => i.productId) })),
      }
    },
    {
      name: 'uv-wishlist',
      version: 1,
      partialize: (s) => ({ local: s.local }),
      // v0 stored only product IDs.
      migrate: (persisted) => {
        const old = persisted as { ids?: string[]; local?: LocalItem[] }
        return { local: old.local ?? (old.ids ?? []).map((productId) => ({ productId })) }
      },
      onRehydrateStorage: () => (state) => {
        if (state) state.ids = state.local.map((i) => i.productId)
      },
    }
  )
)
