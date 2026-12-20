import { useEffect, useState } from 'react'
import { productsApi } from '../services/products'
import type { CartItem } from '../services/cart'

const key = (i: Pick<CartItem, 'productId' | 'color' | 'size'>) => `${i.productId}|${i.color ?? ''}|${i.size ?? ''}`

/**
 * Units left for each bag line. Logged-in carts carry stock from the API;
 * guest lines are looked up from their products. Missing until known.
 */
export function useCartStock(items: CartItem[]): Map<string, number> {
  const [looked, setLooked] = useState<Map<string, number>>(new Map())
  const missing = [...new Set(items.filter((i) => i.stock === undefined).map((i) => i.productId))].sort().join(',')

  useEffect(() => {
    if (!missing) return
    let live = true
    Promise.all(missing.split(',').map((id) => productsApi.getById(id).catch(() => null))).then((products) => {
      if (!live) return
      const map = new Map<string, number>()
      for (const p of products) {
        for (const v of p?.variants ?? []) {
          for (const [size, n] of Object.entries(v.sizeStock)) map.set(key({ productId: p!.id, color: v.color, size }), n)
        }
      }
      setLooked(map)
    })
    return () => {
      live = false
    }
  }, [missing])

  const stock = new Map<string, number>()
  for (const i of items) {
    const n = i.stock ?? looked.get(key(i))
    if (n !== undefined) stock.set(key(i), n)
  }
  return stock
}

export { key as cartLineKey }
