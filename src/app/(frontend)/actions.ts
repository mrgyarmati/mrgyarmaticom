'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

export type SubscribeState = { status: 'idle' | 'ok' | 'error'; message: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // Honeypot: real people never see or fill this field.
  if (formData.get('company')) return { status: 'ok', message: "You're on the list." }

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  if (!emailPattern.test(email) || email.length > 254) {
    return { status: 'error', message: 'That email address does not look right.' }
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
    return { status: 'error', message: 'Something went wrong on our side. Please try again.' }
  }
}
