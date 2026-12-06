export { legalDocs, type LegalDoc, type LegalSlug } from './content'

/**
 * Where privacy questions and requests go. Shown on every legal page, so it must be a
 * mailbox that exists and is read (hello@ is hosted on Zoho Mail).
 */
export const privacyEmail = 'hello@mrgyarmati.com'

/** Date the current versions took effect, for <time> and the sitemap. */
export const legalUpdated = '2026-12-06'

export const legalSlugs = ['privacy', 'cookies', 'terms'] as const

/** Language-neutral paths of the legal pages (slugs are shared by both languages). */
export const legalPath = (slug: (typeof legalSlugs)[number]) => `/${slug}`
