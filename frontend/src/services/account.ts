import api from './api'
import type { Product } from './products'

export interface Profile {
  id: string
  name: string | null
  email: string
  phone: string | null
  role: 'USER' | 'ADMIN'
  newDropsOptIn: boolean
  marketingOptIn: boolean
  wishlistAlerts: boolean
  createdAt: string
}

export type ProfileUpdate = Partial<
  Pick<Profile, 'name' | 'phone' | 'newDropsOptIn' | 'marketingOptIn' | 'wishlistAlerts'>
>

export interface Address {
  id: string
  label: string | null
  fullName: string
  streetAddress: string
  apartment: string | null
  city: string
  state: string
  zipCode: string
  country: string
  phone: string
  isPrimary: boolean
}

export type AddressInput = Omit<Address, 'id' | 'isPrimary' | 'label' | 'apartment'> & {
  label?: string
  apartment?: string
  isPrimary?: boolean
}

export interface WishlistItem {
  id: string
  productId: string
  color: string | null
  size: string | null
  /** Price when saved, to show "Price dropped". */
  savedPrice: number | string
  notify: boolean
  createdAt: string
  product: Product
}

export const accountApi = {
  getProfile: async () => (await api.get<Profile>('/account/profile')).data,
  updateProfile: async (data: ProfileUpdate) => (await api.patch<Profile>('/account/profile', data)).data,
  changePassword: async (currentPassword: string, newPassword: string) =>
    (await api.post<{ refreshToken: string }>('/account/password', { currentPassword, newPassword })).data,

  listAddresses: async () => (await api.get<Address[]>('/account/addresses')).data,
  createAddress: async (data: AddressInput) => (await api.post<Address>('/account/addresses', data)).data,
  updateAddress: async (id: string, data: AddressInput) => (await api.put<Address>(`/account/addresses/${id}`, data)).data,
  setDefaultAddress: async (id: string) => (await api.post<Address[]>(`/account/addresses/${id}/default`)).data,
  removeAddress: async (id: string) => (await api.delete<Address[]>(`/account/addresses/${id}`)).data,

  listWishlist: async () => (await api.get<WishlistItem[]>('/account/wishlist')).data,
  saveWishlistItem: async (productId: string, variant: { color?: string; size?: string } = {}) =>
    (await api.put<WishlistItem[]>(`/account/wishlist/${productId}`, variant)).data,
  setWishlistNotify: async (productId: string, notify: boolean) =>
    (await api.patch<WishlistItem[]>(`/account/wishlist/${productId}`, { notify })).data,
  removeWishlistItem: async (productId: string) => (await api.delete<WishlistItem[]>(`/account/wishlist/${productId}`)).data,
  mergeWishlist: async (items: { productId: string; color?: string; size?: string }[]) =>
    (await api.post<WishlistItem[]>('/account/wishlist/merge', items)).data,
}
