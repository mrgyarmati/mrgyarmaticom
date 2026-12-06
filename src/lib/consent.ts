/**
 * The visitor's cookie choice, kept as a small first-party record in localStorage.
 * Pure functions only, so they run in tests and on the server.
 *
 * Fail closed: a missing, malformed, outdated or expired record means "no choice yet" —
 * optional categories stay off and the banner is shown.
 */

export const CONSENT_KEY = 'cookie-consent'
/** Raise when the purposes or categories change materially, so everyone is asked again. */
export const CONSENT_VERSION = 1
/** How long a choice is kept before asking again. A product default, not a legal figure. */
export const CONSENT_MAX_AGE_DAYS = 180

export type ConsentRecord = { version: number; analytics: boolean; decidedAt: string }

export type ConsentState =
  | { status: 'unknown' }
  | { status: 'saved'; analytics: boolean; decidedAt: string; version: number }

const unknown: ConsentState = { status: 'unknown' }

export function parseConsent(raw: string | null | undefined, now = Date.now()): ConsentState {
  if (!raw) return unknown
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return unknown
  }
  if (!value || typeof value !== 'object') return unknown
  const { version, analytics, decidedAt } = value as Partial<ConsentRecord>
  if (
    version !== CONSENT_VERSION ||
    typeof analytics !== 'boolean' ||
    typeof decidedAt !== 'string'
  ) {
    return unknown
  }
  const decided = Date.parse(decidedAt)
  if (Number.isNaN(decided) || decided > now + 60_000) return unknown
  if (now - decided > CONSENT_MAX_AGE_DAYS * 86_400_000) return unknown
  return { status: 'saved', analytics, decidedAt, version }
}

export function serializeConsent(analytics: boolean, now = new Date()): string {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    analytics,
    decidedAt: now.toISOString(),
  }
  return JSON.stringify(record)
}

/** The page address sent to analytics: no query string or fragment (they can carry personal data). */
export function analyticsPageLocation(origin: string, pathname: string): string {
  return `${origin}${pathname.split(/[?#]/)[0] || '/'}`
}

/** GA4 cookie names this site's tag may set: `_ga` and `_ga_<container id>`. */
export const isGaCookie = (name: string) => name === '_ga' || name.startsWith('_ga_')
