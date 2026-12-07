import config from '@payload-config'
import { getPayload } from 'payload'

import { toLocale } from '@/i18n/config'
import {
  CONFIRM_TTL_DAYS,
  isToken,
  newConfirmToken,
  sendConfirmation,
  sendWelcome,
} from '@/lib/newsletter'

/** Don't resend the confirmation email to the same address more often than this. */
const RESEND_AFTER_MS = 5 * 60_000

type Consent = { consentedAt: string; consentLocale: string; consentText: string }

/**
 * Double opt-in, step 1: record the consent and email a confirmation link. Nothing else is
 * sent to the address until its owner clicks that link. The caller shows the same answer in
 * every case, so the form cannot be used to find out who is on the list.
 */
export async function requestSubscription(email: string, consent: Consent): Promise<void> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'subscribers',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
  })
  const existing = docs[0]

  // Already confirmed and still subscribed: nothing to do (and nothing to send).
  if (existing?.confirmedAt && !existing.unsubscribedAt) return

  // Someone may be signing up an address that is not theirs: don't flood it.
  const lastSent = existing?.confirmSentAt ? Date.parse(existing.confirmSentAt) : 0
  if (Date.now() - lastSent < RESEND_AFTER_MS) return

  const token = newConfirmToken()
  // `unsubscribedAt` stays as it is until the owner confirms: a sign-up alone never
  // re-subscribes an address that opted out.
  const data = { ...consent, confirmToken: token, confirmSentAt: new Date().toISOString() }
  if (existing) {
    await payload.update({ collection: 'subscribers', id: existing.id, data })
  } else {
    await payload.create({ collection: 'subscribers', data: { email, ...data } })
  }
  await sendConfirmation(email, toLocale(consent.consentLocale), token)
}

export type ConfirmResult = 'confirmed' | 'invalid' | 'expired'

/** Double opt-in, step 2: the owner clicked the link. Confirms and sends the welcome email. */
export async function confirmByToken(token: unknown): Promise<ConfirmResult> {
  if (!isToken(token)) return 'invalid'
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'subscribers',
    where: { confirmToken: { equals: token } },
    limit: 1,
    depth: 0,
  })
  const subscriber = docs[0]
  if (!subscriber) return 'invalid'

  const sentAt = subscriber.confirmSentAt ? Date.parse(subscriber.confirmSentAt) : 0
  if (Date.now() - sentAt > CONFIRM_TTL_DAYS * 86_400_000) return 'expired'

  const confirmed = await payload.update({
    collection: 'subscribers',
    id: subscriber.id,
    data: {
      confirmedAt: new Date().toISOString(),
      confirmToken: null,
      unsubscribedAt: null,
    },
  })
  if (confirmed.unsubscribeToken) {
    await sendWelcome(
      confirmed.email,
      toLocale(confirmed.consentLocale),
      confirmed.unsubscribeToken,
    )
  }
  return 'confirmed'
}

/**
 * Storage limitation: a sign-up that was never confirmed is deleted once its link has expired
 * (privacy notice, section 9). Anyone who confirmed at some point is kept, even after
 * unsubscribing: that record is how a later sign-up knows not to re-subscribe them. Rows from
 * before double opt-in (no confirmation ever sent) are left alone. Returns how many went.
 */
export async function deleteExpiredSignups(): Promise<number> {
  const payload = await getPayload({ config })
  const cutoff = new Date(Date.now() - CONFIRM_TTL_DAYS * 86_400_000).toISOString()
  const { docs } = await payload.delete({
    collection: 'subscribers',
    where: {
      and: [{ confirmedAt: { exists: false } }, { confirmSentAt: { less_than: cutoff } }],
    },
    overrideAccess: true,
    depth: 0,
  })
  return docs.length
}
