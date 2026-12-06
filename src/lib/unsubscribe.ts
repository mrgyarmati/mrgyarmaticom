import config from '@payload-config'
import { getPayload } from 'payload'

/**
 * Stop new-post emails for the subscriber holding this token. The row stays, with
 * `unsubscribedAt` set, so the address is not emailed again. Returns false for an unknown token.
 */
export async function unsubscribeByToken(token: unknown): Promise<boolean> {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{20,64}$/.test(token)) return false
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'subscribers',
    where: { unsubscribeToken: { equals: token } },
    limit: 1,
    depth: 0,
  })
  const subscriber = docs[0]
  if (!subscriber) return false
  if (!subscriber.unsubscribedAt) {
    await payload.update({
      collection: 'subscribers',
      id: subscriber.id,
      data: { unsubscribedAt: new Date().toISOString() },
    })
  }
  return true
}
