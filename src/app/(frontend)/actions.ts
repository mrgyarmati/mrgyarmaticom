'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { allow, clientIp, hashIp } from '@/lib/rate-limit'
import { passesTurnstile } from '@/lib/turnstile'

/** `at` changes on every failure so the form can request a fresh human-check token. */
export type FormState = { status: 'idle' | 'ok' | 'error'; message: string; at?: number }
export type SubscribeState = FormState

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fail = (message: string): FormState => ({ status: 'error', message, at: Date.now() })
const tooMany = () => fail('Too many attempts. Please wait a few minutes and try again.')
const notHuman = () => fail('The spam check did not pass. Please try again.')

// ---- Newsletter -------------------------------------------------------------

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real people never see or fill this field.
  if (formData.get('company')) return { status: 'ok', message: "You're on the list." }
  if (!(await allow('subscribe', 5, 10 * 60_000))) return tooMany()
  if (!(await passesTurnstile(formData))) return notHuman()

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  if (!emailPattern.test(email) || email.length > 254) {
    return fail('That email address does not look right.')
  }

  try {
    const payload = await getPayload({ config })
    const existing = await payload.count({
      collection: 'subscribers',
      where: { email: { equals: email } },
    })
    // Same answer whether or not the address was already there, so the form can't be used to probe the list.
    if (existing.totalDocs === 0) {
      await payload.create({ collection: 'subscribers', data: { email } })
    }
    return { status: 'ok', message: "You're on the list. New posts will land in your inbox." }
  } catch {
    return fail('Something went wrong on our side. Please try again.')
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
  const held: FormState = {
    status: 'ok',
    message: 'Thanks — your comment will appear once it has been approved.',
  }
  if (formData.get('website')) return held // honeypot
  if (!(await allow('comment', 3, 10 * 60_000))) return tooMany()
  if (!(await passesTurnstile(formData))) return notHuman()

  const postId = Number(formData.get('post'))
  const name = clean(formData.get('name'), 60)
  const body = clean(formData.get('body'), 2000, true)

  if (!Number.isInteger(postId) || postId <= 0) {
    return fail('This comment form is out of date. Reload the page.')
  }
  if (name.length < 2) return fail('Please add your name.')
  if (body.length < 3) return fail('Please write a comment first.')
  // Link-stuffed comments are almost always spam; they still go to moderation, capped here.
  if ((body.match(/https?:\/\//gi) ?? []).length > 3) {
    return fail('Please include at most three links.')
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
      return fail('Comments are closed on this post.')
    }

    const visitor = hashIp(await clientIp())
    // A second brake that survives server restarts: at most 10 unmoderated comments per sender.
    const waiting = await payload.count({
      collection: 'comments',
      where: { and: [{ visitor: { equals: visitor } }, { status: { equals: 'pending' } }] },
    })
    if (waiting.totalDocs >= 10) return tooMany()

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
    return fail('Something went wrong on our side. Please try again.')
  }
}
