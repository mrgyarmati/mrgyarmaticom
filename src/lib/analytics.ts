/**
 * Analytics, advertising and anti-spam configuration, read from public environment
 * variables at build time. Everything is optional: with nothing set, the site loads no
 * third-party code at all.
 *
 * - Umami / Plausible are cookieless, so they load without a consent prompt.
 * - Google Analytics sets cookies, so it only loads after an Analytics opt-in in this site's
 *   own consent banner (Basic Consent Mode). See `consentMode` below.
 * - Google Ads and AdSense are not deployed. They only ever load in 'google' mode, behind
 *   Google's certified consent message; this site's banner has no advertising category.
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

export const googleTagIds = [analytics.gaId, analytics.adsId].filter((id): id is string =>
  Boolean(id),
)
/**
 * Who asks the visitor for consent before anything from Google loads:
 * - 'none'   — Google Analytics is not configured (and no certified message is in use).
 * - 'banner' — this site's own banner: Necessary (always on) and Analytics (GA4, off until
 *              the visitor opts in). Ads / AdSense never load in this mode.
 * - 'google' — Google's certified consent message (AdSense → Privacy & messaging), switched on
 *              with NEXT_PUBLIC_GOOGLE_CMP=1. Google requires a certified message to serve
 *              personalised ads to UK/EEA/Swiss visitors; our own banner is not one.
 */
export const consentMode: 'none' | 'banner' | 'google' =
  analytics.adsenseClient && /^(1|true)$/i.test(env.googleCmp ?? '')
    ? 'google'
    : analytics.gaId
      ? 'banner'
      : 'none'

export const needsConsent = consentMode === 'banner'

/** An AdSense ad unit id is a plain number. */
export const isAdSlot = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9]{6,20}$/.test(value)

/** Cloudflare Turnstile site key (public). The secret stays server-side in TURNSTILE_SECRET_KEY. */
export const turnstileSiteKey = matching(env.turnstileSiteKey, /^[0-9A-Za-z_-]{10,60}$/) ?? null
