/**
 * Browser-only helpers that decide when Google's scripts may load. Nothing in here runs
 * (and nothing from Google is requested) until the visitor has agreed.
 */
import {
  analytics,
  CONSENT_EVENT,
  CONSENT_KEY,
  type Consent,
  consentMode,
  googleTagIds,
} from './analytics'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    adsbygoogle?: unknown[]
    __tcfapi?: (
      command: string,
      version: number,
      callback: (data: TcData, success: boolean) => void,
    ) => void
  }
}

type TcData = {
  gdprApplies?: boolean
  eventStatus?: string
  purpose?: { consents?: Record<number, boolean> }
}

// ---- This site's own banner ---------------------------------------------------

export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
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

export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

// ---- Script loaders (each runs at most once) -------------------------------------

let gtagLoaded = false
let adsenseLoaded = false

const allGranted = {
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  analytics_storage: 'granted',
}
const allDenied = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
}

function addScript(src: string, attributes: Record<string, string> = {}) {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value)
  document.head.appendChild(script)
}

/** Google Analytics / Google Ads tag. Call only once consent exists. */
export function loadGoogleTags() {
  if (gtagLoaded || googleTagIds.length === 0) return
  gtagLoaded = true

  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // gtag.js expects the raw `arguments` object on the data layer.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', allGranted)
  window.gtag('js', new Date())
  if (analytics.gaId) window.gtag('config', analytics.gaId)
  if (analytics.adsId) window.gtag('config', analytics.adsId)
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagIds[0])}`)
}

/** Tell an already-loaded tag that consent was withdrawn. */
export function revokeGoogleTags() {
  if (gtagLoaded) window.gtag?.('consent', 'update', allDenied)
}

/** The AdSense library. In 'google' consent mode this is also what shows Google's consent message. */
export function loadAdsense() {
  if (adsenseLoaded || !analytics.adsenseClient) return
  adsenseLoaded = true
  window.adsbygoogle = window.adsbygoogle ?? []
  addScript(
    `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(analytics.adsenseClient)}`,
    { crossorigin: 'anonymous' },
  )
}

// ---- "May ads be requested yet?" ---------------------------------------------------

/**
 * In 'banner' mode ads wait for Accept. In 'google' mode the AdSense library loads straight
 * away and Google's own consent message decides what it may do.
 */
export function adsAllowed(): boolean {
  if (!analytics.adsenseClient) return false
  if (consentMode === 'google') return true
  return readConsent() === 'granted'
}

/**
 * 'google' mode only: wait for Google's consent message (IAB TCF) to report a decision,
 * then call back with whether storage was allowed. Calls back with `false` if no consent
 * framework appears — analytics then simply stays off rather than loading unconsented.
 */
export function onGoogleCmpDecision(callback: (storageAllowed: boolean) => void) {
  let tries = 0
  const timer = setInterval(() => {
    if (typeof window.__tcfapi === 'function') {
      clearInterval(timer)
      window.__tcfapi('addEventListener', 2, (data, success) => {
        if (!success) return
        if (data.gdprApplies === false) callback(true)
        else if (data.eventStatus === 'tcloaded' || data.eventStatus === 'useractioncomplete') {
          callback(Boolean(data.purpose?.consents?.[1]))
        }
      })
    } else if (++tries > 40) {
      clearInterval(timer)
      callback(false)
    }
  }, 250)
  return () => clearInterval(timer)
}
