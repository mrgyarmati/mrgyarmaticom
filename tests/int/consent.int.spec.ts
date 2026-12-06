import { describe, expect, it } from 'vitest'

import { legalSlugs } from '@/legal'
import { legalBody } from '@/legal/variants'
import {
  analyticsPageLocation,
  CONSENT_MAX_AGE_DAYS,
  CONSENT_VERSION,
  isGaCookie,
  parseConsent,
  serializeConsent,
} from '@/lib/consent'

const now = Date.parse('2026-12-06T12:00:00Z')
const record = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    version: CONSENT_VERSION,
    analytics: true,
    decidedAt: '2026-12-01T00:00:00Z',
    ...over,
  })

describe('consent record', () => {
  it('round-trips a saved choice', () => {
    expect(parseConsent(serializeConsent(true, new Date(now)), now)).toMatchObject({
      status: 'saved',
      analytics: true,
    })
    expect(parseConsent(serializeConsent(false, new Date(now)), now)).toMatchObject({
      status: 'saved',
      analytics: false,
    })
  })

  it('fails closed on anything missing, malformed or outdated', () => {
    for (const raw of [
      null,
      '',
      'granted', // the old format
      '{not json',
      'null',
      record({ version: CONSENT_VERSION + 1 }),
      record({ analytics: 'yes' }),
      record({ decidedAt: 'yesterday' }),
      record({ decidedAt: '2027-01-01T00:00:00Z' }), // in the future
    ]) {
      expect(parseConsent(raw, now)).toEqual({ status: 'unknown' })
    }
  })

  it('expires after the configured period', () => {
    const old = new Date(now - (CONSENT_MAX_AGE_DAYS + 1) * 86_400_000).toISOString()
    expect(parseConsent(record({ decidedAt: old }), now)).toEqual({ status: 'unknown' })
  })

  it('sends analytics no query string or fragment', () => {
    expect(analyticsPageLocation('https://mrgyarmati.com', '/en/unsubscribe?token=secret#x')).toBe(
      'https://mrgyarmati.com/en/unsubscribe',
    )
  })

  it('recognises only GA cookies for removal', () => {
    expect(isGaCookie('_ga')).toBe(true)
    expect(isGaCookie('_ga_ABC123')).toBe(true)
    expect(isGaCookie('payload-token')).toBe(false)
    expect(isGaCookie('_gat')).toBe(false)
  })
})

describe('legal text variants', () => {
  it('applies cleanly with and without Google Analytics', () => {
    for (const slug of legalSlugs) {
      for (const locale of ['hu', 'en'] as const) {
        for (const analytics of [false, true]) {
          expect(() => legalBody(slug, locale, analytics)).not.toThrow()
        }
      }
    }
  })

  it('only claims GA is inactive when it is', () => {
    expect(legalBody('cookies', 'en', false)).toContain('are not currently active')
    expect(legalBody('cookies', 'en', true)).toContain('`_ga`')
    expect(legalBody('privacy', 'hu', true)).toContain('Google Analytics 4')
    expect(legalBody('privacy', 'hu', false)).not.toContain(
      'Google Analytics 4 szolgáltatást használja',
    )
  })
})
