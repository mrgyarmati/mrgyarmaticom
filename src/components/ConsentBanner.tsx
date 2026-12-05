'use client'

import { useEffect, useSyncExternalStore } from 'react'

import { useDictionary } from '@/i18n/client'
import { analytics, type Consent, consentMode } from '@/lib/analytics'
import {
  loadAdsense,
  loadGoogleTags,
  onGoogleCmpDecision,
  readConsent,
  revokeGoogleTags,
  setConsent,
  subscribeConsent,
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
    return onGoogleCmpDecision((allowed) => (allowed ? loadGoogleTags() : revokeGoogleTags()))
  }, [])
  return null
}

/**
 * 'banner' consent mode: this site's own prompt. Nothing from Google is requested until
 * "Accept" is chosen; "Decline" is remembered and is just as easy to pick.
 */
export function ConsentBanner() {
  const dict = useDictionary().consent
  // On the server (and during hydration) the choice is unknown, so nothing is shown —
  // this avoids flashing the banner at visitors who already chose.
  const consent = useSyncExternalStore<Consent | 'unknown' | null>(
    subscribeConsent,
    readConsent,
    () => 'unknown',
  )

  useEffect(() => {
    if (consent === 'granted') {
      loadGoogleTags()
      loadAdsense()
    } else if (consent !== 'unknown') {
      revokeGoogleTags()
    }
  }, [consent])

  if (consent !== null) return null

  const products = [
    analytics.gaId && 'Analytics',
    analytics.adsId && 'Ads',
    analytics.adsenseClient && 'AdSense',
  ].filter(Boolean)
  const purposes = [
    analytics.gaId && dict.purposes.analytics,
    analytics.adsId && dict.purposes.ads,
    analytics.adsenseClient && dict.purposes.adsense,
  ].filter(Boolean)
  const sentence = (items: unknown[]) =>
    items.length > 1
      ? `${items.slice(0, -1).join(', ')} ${dict.and} ${items.at(-1)}`
      : String(items[0])

  const button =
    'h-11 rounded-xl px-5 font-sans text-sm font-bold transition-colors border border-line-strong text-ink hover:bg-elevated'

  return (
    <section
      role="region"
      aria-label={dict.region}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[720px] rounded-2xl border border-line-strong bg-elevated p-5 shadow-[0_16px_48px_rgb(0_0_0/0.4)] sm:inset-x-6 sm:bottom-6"
    >
      <h2 className="font-display text-2xl font-bold tracking-wide text-ink uppercase">{dict.title}</h2>
      <p className="small-copy mt-1.5">
        {dict.body(sentence(products), sentence(purposes))}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {/* Equal prominence for both choices. */}
        <button type="button" className={button} onClick={() => setConsent('denied')}>
          {dict.decline}
        </button>
        <button type="button" className={button} onClick={() => setConsent('granted')}>
          {dict.accept}
        </button>
      </div>
    </section>
  )
}

/** Footer link that reopens the banner so a choice can be changed or withdrawn. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const label = useDictionary().footer.cookieSettings
  return (
    <button type="button" className={className} onClick={() => setConsent(null)}>
      {label}
    </button>
  )
}
