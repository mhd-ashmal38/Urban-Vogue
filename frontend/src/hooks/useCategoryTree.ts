import { useEffect, useState } from 'react'
import { categoriesApi, type CategoryGroup } from '../services/products'

let cache: CategoryGroup[] | null = null
let pending: Promise<CategoryGroup[]> | null = null

/**
 * Category groups with their subcategories, fetched once per page load and
 * shared by the header, footer and product list. Empty until it arrives;
 * empty on failure (navigation then shows only "Shop all").
 */
export function useCategoryTree(): CategoryGroup[] {
  const [tree, setTree] = useState<CategoryGroup[]>(cache ?? [])

  useEffect(() => {
    if (cache) return
    pending ??= categoriesApi.getTree()
    let live = true
    pending
      .then((groups) => {
        cache = groups
        if (live) setTree(groups)
      })
      .catch(() => {
        pending = null
      })
    return () => {
      live = false
    }
  }, [])

  return tree
}
