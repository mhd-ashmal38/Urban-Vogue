/** Routes of the account area, shared by the header, footer and account pages. */
export const accountLinks = {
  hub: '/account',
  profile: '/account/profile',
  orders: '/account/orders',
  order: (code: string) => `/account/orders/${code}`,
  addresses: '/account/addresses',
  wishlist: '/wishlist',
} as const

/** "Hi, Jane" */
export function greeting(name?: string | null) {
  const first = name?.trim().split(/\s+/)[0]
  return first ? `Hi, ${first}` : 'Hi there'
}
