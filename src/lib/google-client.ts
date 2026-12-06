/**
 * Browser-only helpers that decide when Google's scripts may load. Nothing in here runs
 * (and nothing from Google is requested) until the visitor has agreed.
 */
import { analytics, consentMode, googleTagIds } from './analytics'
import {
  analyticsPageLocation,
  CONSENT_KEY,
  type ConsentState,
  isGaCookie,
  parseConsent,
  serializeConsent,
} from './consent'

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
    [gaDisable: `ga-disable-${string}`]: boolean | undefined
  }
}

type TcData = {
  gdprApplies?: boolean
  eventStatus?: string
  purpose?: { consents?: Record<number, boolean> }
}

const CHANGE_EVENT = 'cookie-consent-change'
const OPEN_EVENT = 'cookie-preferences-open'

// ---- This site's own consent record (banner mode) ----------------------------------

/** The raw stored record: a string, so it can be a stable useSyncExternalStore snapshot. */
export function readConsentRaw(): string {
  try {
    return localStorage.getItem(CONSENT_KEY) ?? ''
  } catch {
    return ''
  }
}

export const readConsent = (): ConsentState => parseConsent(readConsentRaw())

export function saveConsent(analyticsAllowed: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, serializeConsent(analyticsAllowed))
  } catch {
    // Storage blocked: the choice lasts for this page only.
    memoryChoice = serializeConsent(analyticsAllowed)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}
let memoryChoice = ''
export const readConsentSnapshot = () => readConsentRaw() || memoryChoice

export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** The footer's "Cookie Preferences" link asks the consent manager to open its panel. */
export const openCookiePreferences = () => window.dispatchEvent(new Event(OPEN_EVENT))
export function onOpenCookiePreferences(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler)
  return () => window.removeEventListener(OPEN_EVENT, handler)
}

// ---- Google Analytics 4, Basic Consent Mode (banner mode) ---------------------------

let gtagLoaded = false
let analyticsOn = false

const advertisingDenied = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
}

function addScript(src: string, attributes: Record<string, string> = {}) {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value)
  document.head.appendChild(script)
}

function defineGtag() {
  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // gtag.js expects the raw `arguments` object on the data layer.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
}

/**
 * Load GA4 after an Analytics opt-in. Only analytics storage is granted; advertising stays
 * denied. Automatic page views are off: page views are sent by trackPageView() alone, once
 * per page, without query string or fragment.
 */
export function enableAnalytics() {
  const id = analytics.gaId
  if (!id) return
  window[`ga-disable-${id}`] = false
  analyticsOn = true
  if (gtagLoaded) {
    window.gtag?.('consent', 'update', { analytics_storage: 'granted' })
    return
  }
  gtagLoaded = true
  defineGtag()
  window.gtag!('consent', 'default', { ...advertisingDenied, analytics_storage: 'denied' })
  window.gtag!('consent', 'update', { analytics_storage: 'granted' })
  window.gtag!('js', new Date())
  window.gtag!('config', id, { send_page_view: false })
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`)
}

/** Withdrawal: stop collection now, and remove the GA cookies this site created. */
export function disableAnalytics() {
  const id = analytics.gaId
  analyticsOn = false
  if (!id) return
  window[`ga-disable-${id}`] = true
  if (gtagLoaded) window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
  removeGaCookies()
}

let lastPath = ''

/** One page view per page: the first after opt-in, then one per client-side navigation. */
export function trackPageView(pathname: string) {
  if (!analyticsOn || !analytics.gaId || !window.gtag || pathname === lastPath) return
  lastPath = pathname
  window.gtag('event', 'page_view', {
    page_location: analyticsPageLocation(window.location.origin, pathname),
    page_title: document.title,
  })
}

function removeGaCookies() {
  const host = window.location.hostname
  const parts = host.split('.')
  // GA sets its cookies on the widest domain it can (e.g. .mrgyarmati.com); try each level.
  const domains = ['', ...parts.map((_, i) => '.' + parts.slice(i).join('.')).slice(0, -1)]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (!isGaCookie(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`
    }
  }
}

// ---- Google's certified consent message ('google' mode, AdSense) ---------------------

/** Google Analytics / Google Ads tag, once Google's consent message allows storage. */
export function loadGoogleTagsForCmp() {
  if (gtagLoaded || googleTagIds.length === 0) return
  gtagLoaded = true
  defineGtag()
  window.gtag!('js', new Date())
  for (const id of googleTagIds) window.gtag!('config', id)
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagIds[0])}`)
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
let adsenseLoaded = false

/**
 * Ads are requested only in 'google' mode, where Google's certified message decides. This
 * site's own banner offers Analytics only (no advertising is deployed), so in 'banner' mode
 * no ad or ads tag is ever loaded.
 */
export const adsAllowed = (): boolean =>
  Boolean(analytics.adsenseClient) && consentMode === 'google'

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
