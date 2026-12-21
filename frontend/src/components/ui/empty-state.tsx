import type { ReactNode } from 'react'
import {
  FileText,
  FolderOpen,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/** Ready-made icon and copy for existing screens; pass icon/title/description instead for new ones. */
const PRESETS = {
  orders: { icon: Package, title: 'No orders yet', description: 'Orders will appear here when customers make purchases.' },
  products: { icon: ShoppingBag, title: 'No products found', description: 'Add some products to get started.' },
  users: { icon: Users, title: 'No users yet', description: 'Users will appear here when they register.' },
  categories: { icon: FolderOpen, title: 'No categories found', description: 'Create categories to organise your products.' },
  cart: { icon: ShoppingCart, title: 'Your bag is empty', description: 'Add something you love to check out.' },
  search: { icon: Search, title: 'No results found', description: 'Try adjusting your search or filters.' },
  generic: { icon: FileText, title: 'Nothing to show', description: 'Items will appear here.' },
} satisfies Record<string, { icon: LucideIcon; title: string; description: string }>

interface EmptyStateProps {
  /** Preset icon and copy; explicit props win. */
  type?: keyof typeof PRESETS
  icon?: LucideIcon
  title?: string
  description?: ReactNode
  /** Exactly one action, e.g. a "Clear all filters" button. */
  action?: ReactNode
  className?: string
}

/**
 * Why a list is empty and what to do next: accent icon tile, display title,
 * one or two sentences, one action. Loading failures use an error Alert instead.
 */
function EmptyState({ type = 'generic', icon, title, description, action, className }: EmptyStateProps) {
  const preset = PRESETS[type]
  const Icon = icon ?? preset.icon

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 rounded-lg bg-surface-50 px-6 py-12 text-center',
        className
      )}
    >
      <span className="grid size-16 place-items-center rounded-lg bg-accent-100 text-accent-600">
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-7" />
      </span>
      <h2 className="m-0 font-display text-[28px] leading-[1.15] font-semibold text-ink-900">
        {title ?? preset.title}
      </h2>
      <p className="m-0 max-w-100 text-[15px] leading-[22px] text-ink-600">{description ?? preset.description}</p>
      {action}
    </div>
  )
}

export default EmptyState
export { EmptyState }
export type { EmptyStateProps }
