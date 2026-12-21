/** Product list URLs, matching the query the list page reads. */
export const shopLinks = {
  all: '/products',
  newIn: '/products?sort=newest',
  group: (group: string) => `/products?category=${group}`,
  sub: (group: string, sub: string) => `/products?category=${group}&sub=${sub}`,
  search: (q: string) => `/products?q=${encodeURIComponent(q)}`,
}
