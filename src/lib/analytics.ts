/**
 * Analytics, advertising and anti-spam configuration, read from public environment
 * variables at build time. Everything is optional: with nothing set, the site loads no
 * third-party code at all.
 *
 * - Umami / Plausible are cookieless, so they load without a consent prompt.
 * - Google Analytics, Google Ads and AdSense set cookies, so they only load after consent
 *   (required in the UK and EU). See `consentMode` below for who asks.
 */
const env = {
  umamiScript: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
  umamiId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN,
  plausibleScript: process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL,
  gaId: process.env.NEXT_PUBLIC_GA_ID,
  adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT,
  googleCmp: process.env.NEXT_PUBLIC_GOOGLE_CMP,
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
}

const httpsUrl = (value?: string) => {
  try {
    return value && new URL(value).protocol === 'https:' ? value : undefined
  } catch {
    return undefined
  }
}

// Ids are interpolated into script URLs and attributes, so only well-formed ones are accepted.
const matching = (value: string | undefined, pattern: RegExp) =>
  value && pattern.test(value) ? value : undefined

export const analytics = {
  umami:
    httpsUrl(env.umamiScript) && matching(env.umamiId, /^[0-9a-f-]{36}$/i)
      ? { src: env.umamiScript as string, websiteId: env.umamiId as string }
      : null,
  plausible: matching(env.plausibleDomain, /^[a-z0-9.-]+$/i)
    ? {
        domain: env.plausibleDomain as string,
        src: httpsUrl(env.plausibleScript) ?? 'https://plausible.io/js/script.js',
      }
    : null,
  /** GA4 measurement id, e.g. G-XXXXXXXXXX */
  gaId: matching(env.gaId, /^G-[A-Z0-9]{4,20}$/) ?? null,
  /** Google Ads tag id, e.g. AW-1234567890 */
  adsId: matching(env.adsId, /^AW-[0-9]{6,20}$/) ?? null,
  /** AdSense publisher id, e.g. ca-pub-1234567890123456 */
  adsenseClient: matching(env.adsenseClient, /^ca-pub-[0-9]{10,20}$/) ?? null,
}

export const googleTagIds = [analytics.gaId, analytics.adsId].filter((id): id is string => Boolean(id))
const usesGoogle = googleTagIds.length > 0 || Boolean(analytics.adsenseClient)

/**
 * Who asks the visitor for consent before anything from Google loads:
 * - 'none'   — no Google product is configured.
 * - 'banner' — this site's own Accept / Decline banner.
 * - 'google' — Google's certified consent message (AdSense → Privacy & messaging), switched on
 *              with NEXT_PUBLIC_GOOGLE_CMP=1. Google requires a certified message to serve
 *              personalised ads to UK/EEA/Swiss visitors; our own banner is not one.
 */
export const consentMode: 'none' | 'banner' | 'google' = !usesGoogle
  ? 'none'
  : analytics.adsenseClient && /^(1|true)$/i.test(env.googleCmp ?? '')
    ? 'google'
    : 'banner'

export const needsConsent = consentMode === 'banner'

export const CONSENT_KEY = 'cookie-consent'
export const CONSENT_EVENT = 'cookie-consent-change'
export type Consent = 'granted' | 'denied'

/** An AdSense ad unit id is a plain number. */
export const isAdSlot = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9]{6,20}$/.test(value)

/** Cloudflare Turnstile site key (public). The secret stays server-side in TURNSTILE_SECRET_KEY. */
export const turnstileSiteKey = matching(env.turnstileSiteKey, /^[0-9A-Za-z_-]{10,60}$/) ?? null
