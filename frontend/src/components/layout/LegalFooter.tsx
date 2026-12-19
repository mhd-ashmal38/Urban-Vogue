import { cn } from '@/lib/utils'
import { LEGAL_LINKS } from '@/lib/legalLinks'

/** "© Urban Vogue · Privacy · Terms · Help" line. */
export default function LegalFooter({ className }: { className?: string }) {
  return (
    <p className={cn('m-0 text-center text-xs text-ink-600', className)}>
      © Urban Vogue · <a href={LEGAL_LINKS.privacy} className="text-ink-600 underline">Privacy</a> ·{' '}
      <a href={LEGAL_LINKS.terms} className="text-ink-600 underline">Terms</a> ·{' '}
      <a href={LEGAL_LINKS.help} className="text-ink-600 underline">Help</a>
    </p>
  )
}
