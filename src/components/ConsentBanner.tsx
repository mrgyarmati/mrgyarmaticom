'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'

import { useDictionary, useLocale } from '@/i18n/client'
import { localePath } from '@/i18n/config'
import { consentMode } from '@/lib/analytics'
import { parseConsent } from '@/lib/consent'
import {
  disableAnalytics,
  enableAnalytics,
  loadAdsense,
  loadGoogleTagsForCmp,
  onGoogleCmpDecision,
  onOpenCookiePreferences,
  openCookiePreferences,
  readConsentSnapshot,
  saveConsent,
  subscribeConsent,
  trackPageView,
} from '@/lib/google-client'

/**
 * 'google' consent mode: Google's certified consent message (delivered by the AdSense
 * library) asks the visitor. Analytics / Ads tags load only once it reports that storage
 * is allowed. Renders nothing itself.
 */
export function GoogleCmpGate() {
  useEffect(() => {
    if (consentMode !== 'google') return
    loadAdsense()
    return onGoogleCmpDecision((allowed) => allowed && loadGoogleTagsForCmp())
  }, [])
  return null
}

const SERVER = '\u0000server'

const buttonClass =
  'h-11 rounded-xl border border-line-strong px-5 font-sans text-sm font-bold text-ink transition-colors hover:bg-elevated'

/**
 * 'banner' consent mode: this site's own banner and preferences panel.
 *
 * Fail closed: until a valid saved choice says otherwise, Google Analytics is not loaded and
 * nothing is sent to Google. "Accept analytics" and "Reject optional" are equal buttons; the
 * footer's "Cookie Preferences" link reopens the panel at any time to change or withdraw.
 */
export function ConsentManager() {
  const dict = useDictionary().consent
  const locale = useLocale()
  const pathname = usePathname() ?? '/'
  // Unknown on the server and during hydration, so returning visitors never see a flash.
  const raw = useSyncExternalStore(subscribeConsent, readConsentSnapshot, () => SERVER)
  const state = raw === SERVER ? null : parseConsent(raw)
  const analyticsAllowed = state?.status === 'saved' && state.analytics

  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const bodyId = useId()

  // Load or stop Google Analytics whenever the saved choice changes.
  useEffect(() => {
    if (state === null) return
    if (analyticsAllowed) enableAnalytics()
    else disableAnalytics()
  }, [state === null, analyticsAllowed]) // eslint-disable-line react-hooks/exhaustive-deps

  // Exactly one page view per page (initial and each client-side navigation), opt-in only.
  useEffect(() => {
    if (analyticsAllowed) trackPageView(pathname)
  }, [analyticsAllowed, pathname])

  useEffect(
    () =>
      onOpenCookiePreferences(() => {
        opener.current = document.activeElement as HTMLElement | null
        setOpen(true)
      }),
    [],
  )

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  const close = () => {
    setOpen(false)
    opener.current?.focus()
  }
  const choose = (analytics: boolean) => {
    saveConsent(analytics)
    if (open) close()
  }

  if (state === null) return null
  const showBanner = state.status === 'unknown' && !open

  return (
    <>
      {showBanner && (
        <section
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[720px] rounded-2xl border border-line-strong bg-elevated p-5 shadow-[0_16px_48px_rgb(0_0_0/0.4)] sm:inset-x-6 sm:bottom-6"
        >
          <h2
            id={titleId}
            className="font-display text-2xl font-bold tracking-wide text-ink uppercase"
          >
            {dict.title}
          </h2>
          <p id={bodyId} className="small-copy mt-1.5">
            {dict.body}{' '}
            <Link
              href={localePath(locale, '/cookies')}
              className="underline underline-offset-2 hover:text-ink"
            >
              {dict.policy}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {/* Accept and Reject are the same size and style: neither is the "easy" option. */}
            <button type="button" className={buttonClass} onClick={() => choose(true)}>
              {dict.accept}
            </button>
            <button type="button" className={buttonClass} onClick={() => choose(false)}>
              {dict.reject}
            </button>
            <button type="button" className={buttonClass} onClick={openCookiePreferences}>
              {dict.preferences}
            </button>
          </div>
        </section>
      )}

      <dialog
        ref={dialog}
        aria-labelledby={`${titleId}-prefs`}
        // Escape closes without saving anything.
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        className="m-auto w-[min(560px,calc(100vw-1.5rem))] rounded-2xl border border-line-strong bg-elevated p-0 text-body shadow-[0_16px_48px_rgb(0_0_0/0.4)] backdrop:bg-black/50"
      >
        {open && (
          <Preferences
            key={raw}
            titleId={`${titleId}-prefs`}
            initialAnalytics={analyticsAllowed}
            onSave={choose}
            onClose={close}
          />
        )}
      </dialog>
    </>
  )
}

function Preferences({
  titleId,
  initialAnalytics,
  onSave,
  onClose,
}: {
  titleId: string
  initialAnalytics: boolean
  onSave: (analytics: boolean) => void
  onClose: () => void
}) {
  const dict = useDictionary().consent
  const [analytics, setAnalytics] = useState(initialAnalytics)

  return (
    <form
      method="dialog"
      className="p-6"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(analytics)
      }}
    >
      <h2 id={titleId} className="font-display text-2xl font-bold tracking-wide text-ink uppercase">
        {dict.prefsTitle}
      </h2>

      <fieldset className="mt-5 space-y-5">
        <legend className="sr-only">{dict.prefsTitle}</legend>
        <div className="flex items-start gap-3">
          <input
            id="consent-necessary"
            type="checkbox"
            checked
            disabled
            aria-describedby="consent-necessary-desc"
            className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
          />
          <div>
            <label htmlFor="consent-necessary" className="font-sans text-sm font-bold text-ink">
              {dict.necessary} <span className="font-normal text-muted">({dict.alwaysOn})</span>
            </label>
            <p id="consent-necessary-desc" className="small-copy mt-1">
              {dict.necessaryBody}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <input
            id="consent-analytics"
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
            aria-describedby="consent-analytics-desc"
            className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
          />
          <div>
            <label htmlFor="consent-analytics" className="font-sans text-sm font-bold text-ink">
              {dict.analytics}
            </label>
            <p id="consent-analytics-desc" className="small-copy mt-1">
              {dict.analyticsBody}
            </p>
          </div>
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" className={buttonClass}>
          {dict.save}
        </button>
        <button type="button" className={buttonClass} onClick={onClose}>
          {dict.close}
        </button>
      </div>
    </form>
  )
}

/** Footer link that opens the preferences panel, so a choice can be changed or withdrawn. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const label = useDictionary().footer.cookieSettings
  return (
    <button type="button" className={className} onClick={openCookiePreferences}>
      {label}
    </button>
  )
}
