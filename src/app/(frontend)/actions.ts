'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { privacyEmail } from '@/legal'
import { allow, clientIp, hashIp } from '@/lib/rate-limit'
import { passesTurnstile } from '@/lib/turnstile'
import { unsubscribeByToken } from '@/lib/unsubscribe'

/** `at` changes on every failure so the form can request a fresh human-check token. */
export type FormState = { status: 'idle' | 'ok' | 'error'; message: string; at?: number }
export type SubscribeState = FormState

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fail = (message: string): FormState => ({ status: 'error', message, at: Date.now() })

/** Forms send their page's language in a hidden field so replies come back in it. */
const dictionaryFor = (formData: FormData) => getDictionary(toLocale(formData.get('locale')))

// ---- Newsletter -------------------------------------------------------------

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const dict = dictionaryFor(formData)
  // Honeypot: real people never see or fill this field.
  if (formData.get('company')) return { status: 'ok', message: dict.newsletter.ok }
  if (!(await allow('subscribe', 5, 10 * 60_000))) return fail(dict.forms.tooMany)
  if (!(await passesTurnstile(formData))) return fail(dict.forms.notHuman)

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  if (!emailPattern.test(email) || email.length > 254) {
    return fail(dict.newsletter.badEmail)
  }
  // Marketing email needs its own, actively ticked consent; an address alone is not consent.
  if (formData.get('consent') !== 'yes') return fail(dict.newsletter.needConsent)

  const consent = {
    consentedAt: new Date().toISOString(),
    consentLocale: toLocale(formData.get('locale')),
    consentText: dict.newsletter.consent,
  }

  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      select: { email: true },
    })
    // Same answer whether or not the address was already there, so the form can't be used to probe the list.
    // A repeat sign-up refreshes the consent record.
    if (docs.length === 0) {
      await payload.create({ collection: 'subscribers', data: { email, ...consent } })
    } else {
      // Signing up again after unsubscribing is a fresh opt-in.
      await payload.update({
        collection: 'subscribers',
        id: docs[0].id,
        data: { ...consent, unsubscribedAt: null },
      })
    }
    return { status: 'ok', message: dict.newsletter.ok }
  } catch {
    return fail(dict.forms.serverError)
  }
}

// ---- Comments ---------------------------------------------------------------

/** Collapse whitespace runs and strip control characters; comments are stored and shown as plain text. */
function clean(value: FormDataEntryValue | null, max: number, keepNewlines = false): string {
  let text = String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
  text = keepNewlines
    ? text.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n')
    : text.replace(/\s+/g, ' ')
  return text.trim().slice(0, max)
}

export async function submitComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const dict = dictionaryFor(formData)
  const held: FormState = { status: 'ok', message: dict.comments.held }
  if (formData.get('website')) return held // honeypot
  if (!(await allow('comment', 3, 10 * 60_000))) return fail(dict.forms.tooMany)
  if (!(await passesTurnstile(formData))) return fail(dict.forms.notHuman)

  const postId = Number(formData.get('post'))
  const name = clean(formData.get('name'), 60)
  const body = clean(formData.get('body'), 2000, true)

  if (!Number.isInteger(postId) || postId <= 0) {
    return fail(dict.comments.outdated)
  }
  if (name.length < 2) return fail(dict.comments.needName)
  if (body.length < 3) return fail(dict.comments.needBody)
  // Link-stuffed comments are almost always spam; they still go to moderation, capped here.
  if ((body.match(/https?:\/\//gi) ?? []).length > 3) {
    return fail(dict.comments.tooManyLinks)
  }

  try {
    const payload = await getPayload({ config })
    // Only published posts that accept comments.
    const { docs } = await payload.find({
      collection: 'posts',
      depth: 0,
      limit: 1,
      where: {
        and: [
          { id: { equals: postId } },
          { _status: { equals: 'published' } },
          { allowComments: { not_equals: false } },
        ],
      },
      select: { slug: true },
    })
    if (docs.length === 0) {
      return fail(dict.comments.closed)
    }

    const visitor = hashIp(await clientIp())
    // A second brake that survives server restarts: at most 10 unmoderated comments per sender.
    const waiting = await payload.count({
      collection: 'comments',
      where: { and: [{ visitor: { equals: visitor } }, { status: { equals: 'pending' } }] },
    })
    if (waiting.totalDocs >= 10) return fail(dict.forms.tooMany)

    // The same text again (a double submit, or a bot repeating itself) is quietly dropped.
    const duplicate = await payload.count({
      collection: 'comments',
      where: { and: [{ post: { equals: postId } }, { body: { equals: body } }] },
    })
    if (duplicate.totalDocs > 0) return held

    await payload.create({
      collection: 'comments',
      data: { post: postId, name, body, status: 'pending', visitor },
    })
    return held
  } catch {
    return fail(dict.forms.serverError)
  }
}

// ---- Unsubscribe ------------------------------------------------------------------

export async function unsubscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const dict = dictionaryFor(formData)
  if (!(await allow('unsubscribe', 10, 10 * 60_000))) return fail(dict.forms.tooMany)
  try {
    const ok = await unsubscribeByToken(formData.get('token'))
    return ok
      ? { status: 'ok', message: dict.unsubscribe.done }
      : fail(dict.unsubscribe.invalid.replace('{email}', privacyEmail))
  } catch {
    return fail(dict.forms.serverError)
  }
}
