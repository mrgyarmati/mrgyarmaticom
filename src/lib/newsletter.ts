import { randomBytes } from 'crypto'
import type { Payload, PayloadRequest } from 'payload'

import { type Locale, localePath, toLocale } from '@/i18n/config'
import { serverUrl } from '@/lib/preview'

/**
 * New-post emails, sent through Resend templates (one per language) to subscribers who gave
 * consent and have not unsubscribed. Each email carries the subscriber's own unsubscribe link,
 * and List-Unsubscribe headers for one-click unsubscribing in mail apps.
 *
 * Off unless NEWSLETTER_ENABLED=true and RESEND_API_KEY are set, so local and preview
 * environments never email real people.
 */
export const newsletterEnabled = () =>
  process.env.NEWSLETTER_ENABLED === 'true' && Boolean(process.env.RESEND_API_KEY)

/** Published Resend templates (aliases), one per language; env vars override the defaults. */
const templates: Record<'newPost' | 'confirm' | 'welcome', Record<Locale, string>> = {
  newPost: {
    hu: process.env.RESEND_TEMPLATE_NEW_POST_HU || 'mr-gyarmati-new-post-hu',
    en: process.env.RESEND_TEMPLATE_NEW_POST_EN || 'mr-gyarmati-new-post-en',
  },
  confirm: {
    hu: process.env.RESEND_TEMPLATE_CONFIRM_HU || 'mr-gyarmati-confirmation-hu',
    en: process.env.RESEND_TEMPLATE_CONFIRM_EN || 'mr-gyarmati-confirmation-en',
  },
  welcome: {
    hu: process.env.RESEND_TEMPLATE_WELCOME_HU || 'mr-gyarmati-welcome-hu',
    en: process.env.RESEND_TEMPLATE_WELCOME_EN || 'mr-gyarmati-welcome-en',
  },
}

/** How long a confirmation link stays valid. */
export const CONFIRM_TTL_DAYS = 7

const from = () =>
  `${process.env.EMAIL_FROM_NAME || 'Mr. Gyarmati'} <${process.env.EMAIL_FROM_ADDRESS || 'hello@mrgyarmati.com'}>`

export const newUnsubscribeToken = () => randomBytes(24).toString('base64url')
export const newConfirmToken = newUnsubscribeToken

/** Tokens are 24 random bytes in base64url (32 characters). */
export const isToken = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(value)

export const confirmPageUrl = (locale: Locale, token: string) =>
  `${serverUrl}${localePath(locale, '/newsletter/confirm')}?token=${encodeURIComponent(token)}`

export const unsubscribePageUrl = (locale: Locale, token: string) =>
  `${serverUrl}${localePath(locale, '/unsubscribe')}?token=${encodeURIComponent(token)}`

/** RFC 8058 one-click endpoint (outside the locale routing; see src/app/next/unsubscribe). */
export const oneClickUrl = (token: string) =>
  `${serverUrl}/next/unsubscribe?token=${encodeURIComponent(token)}`

type Outcome = { recipients: number; failed: number; errors: string[] }

/**
 * Email every active subscriber about a newly published post. The caller has already claimed
 * the post in the `newsletter-sends` log, so this runs at most once per post.
 */
export async function sendNewPost(
  payload: Payload,
  postId: number,
  req?: PayloadRequest,
): Promise<Outcome> {
  const posts: Partial<Record<Locale, { title: string; excerpt: string; url: string }>> = {}
  const postFor = async (locale: Locale) => {
    if (!posts[locale]) {
      const post = await payload.findByID({
        collection: 'posts',
        id: postId,
        locale,
        depth: 0,
        req,
      })
      posts[locale] = {
        title: post.title,
        excerpt: post.excerpt || post.title,
        url: `${serverUrl}${localePath(locale, `/blog/${post.slug}`)}`,
      }
    }
    return posts[locale]!
  }

  const { docs: subscribers } = await payload.find({
    collection: 'subscribers',
    pagination: false,
    depth: 0,
    req,
    // Double opt-in: only addresses whose owner clicked the confirmation link.
    where: {
      and: [
        { consentedAt: { exists: true } },
        { confirmedAt: { exists: true } },
        { unsubscribedAt: { exists: false } },
      ],
    },
  })

  const emails = []
  for (const subscriber of subscribers) {
    let token = subscriber.unsubscribeToken
    if (!token) {
      token = newUnsubscribeToken()
      await payload.update({
        collection: 'subscribers',
        id: subscriber.id,
        data: { unsubscribeToken: token },
        req,
      })
    }
    const locale = toLocale(subscriber.consentLocale)
    const post = await postFor(locale)
    emails.push({
      from: from(),
      to: [subscriber.email],
      headers: unsubscribeHeaders(token),
      template: {
        id: templates.newPost[locale],
        variables: {
          POST_TITLE: post.title,
          POST_EXCERPT: post.excerpt.slice(0, 1900),
          POST_URL: post.url,
          UNSUBSCRIBE_LINK: unsubscribePageUrl(locale, token),
        },
      },
    })
  }

  const outcome: Outcome = { recipients: emails.length, failed: 0, errors: [] }
  // Resend's batch endpoint takes up to 100 emails per call (default limit: 10 requests/second).
  for (let i = 0; i < emails.length; i += 100) {
    const batch = emails.slice(i, i + 100)
    const error = await postBatch(batch, `newsletter-post-${postId}-${i / 100}`)
    if (error) {
      outcome.failed += batch.length
      outcome.errors.push(error)
    }
  }
  return outcome
}

/** Unsubscribe headers for mail apps (RFC 8058 one-click). */
const unsubscribeHeaders = (token: string) => ({
  'List-Unsubscribe': `<${oneClickUrl(token)}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
})

/**
 * Transactional emails (confirm and welcome). Returns false when not sent. With
 * NEWSLETTER_ENABLED off nothing is sent; outside production the confirmation link is logged
 * instead, so the flow can be tested locally without emailing anyone.
 */
async function sendOne(email: Record<string, unknown>, devLink?: string): Promise<boolean> {
  if (!newsletterEnabled()) {
    if (process.env.NODE_ENV !== 'production' && devLink) {
      console.info(`[newsletter] NEWSLETTER_ENABLED is off; not emailed. Link: ${devLink}`)
    } else {
      console.warn('[newsletter] NEWSLETTER_ENABLED is off; email not sent.')
    }
    return false
  }
  const error = await post('https://api.resend.com/emails', email)
  if (error) console.error(`[newsletter] ${error}`)
  return !error
}

export function sendConfirmation(to: string, locale: Locale, token: string) {
  const link = confirmPageUrl(locale, token)
  return sendOne(
    {
      from: from(),
      to: [to],
      template: { id: templates.confirm[locale], variables: { CONFIRM_LINK: link } },
    },
    link,
  )
}

export function sendWelcome(to: string, locale: Locale, unsubscribeToken: string) {
  return sendOne({
    from: from(),
    to: [to],
    headers: unsubscribeHeaders(unsubscribeToken),
    template: {
      id: templates.welcome[locale],
      variables: {
        BLOG_URL: `${serverUrl}${localePath(locale, '/blog')}`,
        UNSUBSCRIBE_LINK: unsubscribePageUrl(locale, unsubscribeToken),
      },
    },
  })
}

const postBatch = (batch: unknown[], idempotencyKey: string) =>
  post('https://api.resend.com/emails/batch', batch, idempotencyKey)

async function post(url: string, body: unknown, idempotencyKey?: string): Promise<string | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: JSON.stringify(body),
    })
    if (res.ok) return null
    if (res.status === 429 && attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
      continue
    }
    return `Resend ${res.status}: ${(await res.text()).slice(0, 500)}`
  }
  return 'Resend: rate limited'
}
