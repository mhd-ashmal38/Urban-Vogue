import { accountLinks } from '@/lib/accountLinks'
import { Link } from 'react-router-dom'
import { LEGAL_LINKS } from '@/lib/legalLinks'
import { shopLinks } from '@/lib/shopLinks'
import { useCategoryTree } from '@/hooks/useCategoryTree'
import Wordmark from './Wordmark'
import LegalFooter from './LegalFooter'

const HELP_LINKS = [
  { label: 'Help centre', to: LEGAL_LINKS.help },
  { label: 'Shipping', to: LEGAL_LINKS.help },
  { label: 'Returns', to: LEGAL_LINKS.help },
  { label: 'Contact us', to: LEGAL_LINKS.help },
]
const ACCOUNT_LINKS = [
  { label: 'My orders', to: accountLinks.orders },
  { label: 'Wishlist', to: accountLinks.wishlist },
  { label: 'Profile', to: accountLinks.profile },
  { label: 'Log in', to: '/login' },
]

const heading = 'text-overline font-bold uppercase text-ink-600'
const link = 'text-sm text-ink-900 no-underline hover:underline'

/** Site footer: brand, Shop / Help / Account columns, legal line. Mobile is a compact stack. */
export default function SiteFooter() {
  const groups = useCategoryTree()
  const shop = [
    ...groups.map((g) => ({ label: g.name, to: shopLinks.group(g.slug) })),
    { label: 'New in', to: shopLinks.newIn },
  ]

  return (
    <footer className="border-t border-border-200 md:bg-surface-50">
      {/* Desktop */}
      <div className="max-md:hidden">
        <div className="mx-auto grid max-w-[1360px] grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-10 px-10 pt-14 pb-8">
          <div className="col-span-2 flex min-w-0 flex-col gap-4">
            <Wordmark className="text-xl leading-none" />
            <p className="m-0 max-w-80 text-sm text-ink-600">City-sharp clothing, made to be worn hard and kept for years.</p>
          </div>
          <FooterColumn title="Shop" links={shop} />
          <FooterColumn title="Help" links={HELP_LINKS} />
          <FooterColumn title="Account" links={ACCOUNT_LINKS} />
        </div>
        <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-4 border-t border-border-200 px-10 pt-5 pb-8 text-xs text-ink-600">
          <span>© Urban Vogue</span>
          <LegalFooter showBrand={false} className="text-left" />
        </div>
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-3 px-4 pt-6 pb-10 md:hidden">
        <Wordmark className="text-base leading-none" />
        <p className="m-0 text-[13px] leading-5 text-ink-600">
          <a href={LEGAL_LINKS.help} className="text-ink-600 underline">Help</a> ·{' '}
          <a href={LEGAL_LINKS.help} className="text-ink-600 underline">Shipping</a> ·{' '}
          <a href={LEGAL_LINKS.privacy} className="text-ink-600 underline">Privacy</a> ·{' '}
          <a href={LEGAL_LINKS.terms} className="text-ink-600 underline">Terms</a>
        </p>
        <span className="text-xs text-ink-600">© Urban Vogue</span>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <span className={heading}>{title}</span>
      {links.map((l) =>
        l.to.startsWith('/') ? (
          <Link key={l.label} to={l.to} className={link}>
            {l.label}
          </Link>
        ) : (
          <a key={l.label} href={l.to} className={link}>
            {l.label}
          </a>
        )
      )}
    </div>
  )
}
