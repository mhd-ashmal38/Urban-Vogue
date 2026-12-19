import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

import { LEGAL_LINKS } from './legalLinks'

interface AuthLayoutProps {
  /** Editorial statement on the oxblood panel, e.g. "Wear the city." */
  statement: string
  /** Supporting line under the statement. */
  lead: string
  /** Optional benefit list on the panel (Register). */
  benefits?: string[]
  /** Desktop top-right prompt, e.g. "No account? Sign up". */
  topAction?: ReactNode
  /**
   * Mobile header: `banner` repeats the editorial statement above the form (Log in);
   * `back` is a slim bar with a back button to the previous step.
   */
  mobileHeader: { variant: 'banner' } | { variant: 'back'; to: string }
  /** Panel artwork: `arches` (Log in, Reset password) or `block` (Register, Forgot password, Verify code). */
  artwork?: 'arches' | 'block'
  children: ReactNode
}

function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-display font-semibold uppercase', className)}>Urban Vogue</span>
  )
}

/** Block, arch and dome standing in for the campaign photo (desktop only). */
function PanelBlock() {
  return (
    <div aria-hidden="true">
      <div className="absolute right-16 bottom-0 h-75 w-45 rounded-t-[20px] bg-accent-100" />
      <div className="absolute right-57 bottom-0 h-47.5 w-30 rounded-t-[60px] bg-ink-900" />
      <div className="absolute right-27 bottom-75 h-11.5 w-23 rounded-t-[46px] bg-auth-panel-shade" />
    </div>
  )
}

/** Arches and dot standing in for the campaign photo. */
function PanelShapes({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true">
      <div
        className={cn(
          'absolute bottom-0 bg-accent-100',
          compact ? 'right-6 h-42.5 w-27.5 rounded-t-[55px]' : 'right-12 h-82.5 w-55 rounded-t-[110px]'
        )}
      />
      <div
        className={cn(
          'absolute bottom-0 bg-auth-panel-shade',
          compact ? 'right-27.5 h-27.5 w-19 rounded-t-[38px]' : 'right-50 h-55 w-37.5 rounded-t-[75px]'
        )}
      />
      <div
        className={cn(
          'absolute rounded-full bg-ink-900',
          compact ? 'right-13 bottom-30 size-9' : 'right-24 bottom-35 size-16'
        )}
      />
    </div>
  )
}

/**
 * Shared shell for every auth screen (design/screens/*).
 * Desktop: oxblood editorial panel beside a 400px form column.
 * Mobile: the form alone, under a banner (Log in) or a back bar (other steps).
 * Children render once, so field ids stay unique at every breakpoint.
 */
export default function AuthLayout({
  statement,
  lead,
  benefits,
  topAction,
  mobileHeader,
  artwork = 'arches',
  children,
}: AuthLayoutProps) {
  const isBanner = mobileHeader.variant === 'banner'

  return (
    <div className="flex min-h-svh flex-col bg-surface-0 text-ink-900 md:flex-row md:flex-wrap">
      {/* Mobile: back bar */}
      {mobileHeader.variant === 'back' && (
        <header className="flex h-16 flex-none items-center justify-between border-b border-border-200 px-3 md:hidden">
          <Link
            to={mobileHeader.to}
            aria-label="Back"
            className="grid size-11 place-items-center rounded-md text-ink-900"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-5" />
          </Link>
          <Link to="/" className="text-ink-900 no-underline">
            <Wordmark className="text-wordmark-mobile" />
          </Link>
          <span className="w-11" />
        </header>
      )}

      {/* Mobile: editorial banner */}
      {isBanner && (
        <header className="relative flex h-52.5 flex-none flex-col justify-between overflow-hidden bg-accent-500 p-6 text-on-brand md:hidden">
          <PanelShapes compact />
          <Link to="/" className="relative text-on-brand no-underline">
            <Wordmark className="text-wordmark-mobile" />
          </Link>
          <p className="relative mb-4.5 max-w-50 font-display text-statement-mobile font-semibold">
            {statement}
          </p>
        </header>
      )}

      {/* Desktop: editorial panel */}
      <section
        aria-label="Urban Vogue"
        className="relative hidden min-h-90 flex-[1_1_520px] flex-col justify-between gap-8 overflow-hidden bg-accent-500 p-12 text-on-brand md:flex"
      >
        <Link to="/" className="relative text-on-brand no-underline">
          <Wordmark className="text-wordmark" />
        </Link>
        {artwork === 'block' ? <PanelBlock /> : <PanelShapes />}
        <div className="relative flex max-w-110 flex-col gap-4">
          <span className="text-overline font-bold uppercase text-auth-panel-muted">
            New season · Autumn / Winter
          </span>
          <p className="m-0 font-display text-statement font-semibold">{statement}</p>
          <p className="m-0 text-base max-w-85 text-auth-panel-muted">{lead}</p>
          {benefits && (
            <ul className="mt-2 flex list-none flex-col gap-3 p-0">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5 text-lead font-medium">
                  <span className="grid size-6 flex-none place-items-center rounded-full bg-accent-100 text-accent-500">
                    <Check aria-hidden="true" strokeWidth={1.75} className="size-4" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <main className="flex flex-1 flex-col md:flex-[1_1_480px] md:gap-6 md:px-12 md:py-8">
        <div className="hidden flex-wrap items-center justify-between gap-4 md:flex">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-ink-900 no-underline"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-5" />
            Back to store
          </Link>
          {topAction && <span className="text-sm text-ink-600">{topAction}</span>}
        </div>

        <div className="flex flex-1 flex-col md:items-center md:justify-center">
          <div
            className={cn(
              'flex w-full flex-1 flex-col gap-6 px-6 pt-7 pb-6 md:max-w-100 md:flex-none md:gap-8 md:p-0',
              isBanner && 'relative -mt-5 gap-5.5 rounded-t-lg bg-surface-0 md:mt-0 md:rounded-none'
            )}
          >
            {children}
          </div>
        </div>

        <p className="m-0 hidden text-center text-xs text-ink-600 md:block">
          © Urban Vogue · <a href={LEGAL_LINKS.privacy} className="text-ink-600 underline">Privacy</a> ·{' '}
          <a href={LEGAL_LINKS.terms} className="text-ink-600 underline">Terms</a> ·{' '}
          <a href={LEGAL_LINKS.help} className="text-ink-600 underline">Help</a>
        </p>
      </main>
    </div>
  )
}
