import { cn } from '@/lib/utils'

/** "URBAN VOGUE" set in Bodoni Moda 600, uppercase, 0.14em tracking. Size comes from className. */
export default function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-display font-semibold whitespace-nowrap uppercase tracking-[0.14em] text-ink-900', className)}>
      Urban Vogue
    </span>
  )
}
