/**
 * Analytics configuration, read from public environment variables at build time.
 * Everything is optional: with nothing set, the site loads no tracking code at all.
 *
 * - Umami / Plausible are cookieless, so they load without a consent prompt.
 * - Google Analytics and Google Ads set cookies, so they only load after the visitor
 *   says yes in the consent banner (required in the UK and EU).
 */
const env = {
  umamiScript: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
  umamiId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN,
  plausibleScript: process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL,
  gaId: process.env.NEXT_PUBLIC_GA_ID,
  adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
}

const httpsUrl = (value?: string) => {
  try {
    return value && new URL(value).protocol === 'https:' ? value : undefined
  } catch {
    return undefined
  }
}

// Ids are interpolated into script URLs, so only well-formed ones are accepted.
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
}

export const googleTagIds = [analytics.gaId, analytics.adsId].filter((id): id is string => Boolean(id))
export const needsConsent = googleTagIds.length > 0

export const CONSENT_KEY = 'cookie-consent'
export const CONSENT_EVENT = 'cookie-consent-change'
export type Consent = 'granted' | 'denied'
