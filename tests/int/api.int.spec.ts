import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

// Needs the database from `pnpm db:up`. Read-only: it never writes to it.
let payload: Payload

describe('Payload access control', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('never exposes drafts to the public', async () => {
    const { docs } = await payload.find({
      collection: 'posts',
      overrideAccess: false, // behave like an anonymous REST request
      limit: 100,
    })
    expect(docs.every((post) => post._status === 'published')).toBe(true)
  })

  it('keeps users and newsletter subscribers private', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.find({ collection: 'subscribers', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('does not let anonymous visitors create content', async () => {
    await expect(
      payload.create({
        collection: 'tags',
        data: { name: 'Should not exist', slug: 'should-not-exist' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('only shows approved comments to the public, without the sender id', async () => {
    const { docs } = await payload.find({
      collection: 'comments',
      overrideAccess: false,
      limit: 100,
    })
    expect(docs.every((comment) => comment.status === 'approved')).toBe(true)
    expect(docs.every((comment) => comment.visitor === undefined)).toBe(true)
  })

  it('does not let the public write comments or search entries through the API', async () => {
    await expect(
      payload.create({
        collection: 'comments',
        data: { post: 1, name: 'x', body: 'direct API write', status: 'approved' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({
        collection: 'search',
        where: { id: { exists: true } },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('lets the public read site settings', async () => {
    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    expect(settings.siteName).toBeTruthy()
  })
})
