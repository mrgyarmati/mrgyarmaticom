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

const templates: Record<Locale, string> = {
  hu: process.env.RESEND_TEMPLATE_NEW_POST_HU || 'mr-gyarmati-j-blogbejegyzs-hu',
  en: process.env.RESEND_TEMPLATE_NEW_POST_EN || 'mr-gyarmati-new-blog-post-en',
}

const from = () =>
  `${process.env.EMAIL_FROM_NAME || 'Mr. Gyarmati'} <${process.env.EMAIL_FROM_ADDRESS || 'hello@mrgyarmati.com'}>`

export const newUnsubscribeToken = () => randomBytes(24).toString('base64url')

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
    where: {
      and: [{ consentedAt: { exists: true } }, { unsubscribedAt: { exists: false } }],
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
      headers: {
        'List-Unsubscribe': `<${oneClickUrl(token)}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      template: {
        id: templates[locale],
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

async function postBatch(batch: unknown[], idempotencyKey: string): Promise<string | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(batch),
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
