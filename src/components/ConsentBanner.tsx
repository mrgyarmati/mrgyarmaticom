'use client'

import { useEffect, useSyncExternalStore } from 'react'

import { analytics, CONSENT_EVENT, CONSENT_KEY, type Consent, googleTagIds } from '@/lib/analytics'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function setConsent(value: Consent | null) {
  try {
    if (value) localStorage.setItem(CONSENT_KEY, value)
    else localStorage.removeItem(CONSENT_KEY)
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

let loaded = false

/** Loads Google's tag once, and only ever after the visitor has agreed. */
function loadGoogleTags() {
  if (loaded || googleTagIds.length === 0) return
  loaded = true

  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // gtag.js expects the raw `arguments` object on the data layer.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  })
  window.gtag('js', new Date())
  if (analytics.gaId) window.gtag('config', analytics.gaId)
  if (analytics.adsId) window.gtag('config', analytics.adsId)

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagIds[0])}`
  document.head.appendChild(script)
}

/**
 * Shown only when Google Analytics or Google Ads is configured. Nothing from Google is
 * requested until "Accept" is chosen; "Decline" is remembered and is just as easy to pick.
 */
export function ConsentBanner() {
  // On the server (and during hydration) the choice is unknown, so nothing is shown —
  // this avoids flashing the banner at visitors who already chose.
  const consent = useSyncExternalStore<Consent | 'unknown' | null>(subscribe, readConsent, () => 'unknown')

  useEffect(() => {
    if (consent === 'granted') loadGoogleTags()
    // Withdrawing consent: stop Google's tag from storing anything further.
    if (consent !== 'granted' && consent !== 'unknown' && loaded) {
      window.gtag?.('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      })
    }
  }, [consent])

  if (consent !== null) return null

  const button =
    'h-11 rounded-xl px-5 font-mono text-sm font-bold transition-colors border border-line-strong text-ink hover:bg-elevated'

  return (
    <section
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[720px] rounded-2xl border border-line-strong bg-elevated p-5 shadow-[0_16px_48px_rgb(0_0_0/0.4)] sm:inset-x-6 sm:bottom-6"
    >
      <h2 className="font-display text-lg font-semibold text-ink">Cookies for visitor statistics</h2>
      <p className="small-copy mt-1.5">
        With your permission this site uses Google
        {analytics.gaId ? ' Analytics' : ''}
        {analytics.gaId && analytics.adsId ? ' and' : ''}
        {analytics.adsId ? ' Ads' : ''} cookies to count visits
        {analytics.adsId ? ' and measure advertising' : ''}. Nothing is loaded unless you accept,
        and you can change your mind any time from the footer.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {/* Equal prominence for both choices. */}
        <button type="button" className={button} onClick={() => setConsent('denied')}>
          Decline
        </button>
        <button type="button" className={button} onClick={() => setConsent('granted')}>
          Accept
        </button>
      </div>
    </section>
  )
}

/** Footer link that reopens the banner so a choice can be changed or withdrawn. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => setConsent(null)}>
      Cookie settings
    </button>
  )
}
