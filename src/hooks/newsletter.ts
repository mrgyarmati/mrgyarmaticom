import type { CollectionAfterChangeHook } from 'payload'

import { newsletterEnabled, sendNewPost } from '@/lib/newsletter'

/**
 * Email subscribers the first time a post goes live (published by hand or by schedule), if
 * "Email subscribers" is ticked. Edits to an already-published post never send anything, and
 * the unique row in `newsletter-sends` makes a second send for the same post impossible.
 */
export const emailSubscribersOnPublish: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  const firstPublish = doc._status === 'published' && previousDoc?._status !== 'published'
  if (!firstPublish || !doc.emailSubscribers || req.context?.skipNewsletter) return doc

  const { payload } = req
  if (!newsletterEnabled()) {
    payload.logger.info(`Newsletter not sent for post ${doc.id}: NEWSLETTER_ENABLED is off.`)
    return doc
  }

  const already = await payload.count({
    collection: 'newsletter-sends',
    where: { post: { equals: doc.id } },
    req,
  })
  if (already.totalDocs > 0) return doc

  let log
  try {
    // Claim the post first; the unique index rejects a concurrent second claim.
    log = await payload.create({ collection: 'newsletter-sends', data: { post: doc.id, status: 'sending' }, req })
  } catch {
    return doc
  }

  try {
    const outcome = await sendNewPost(payload, doc.id, req)
    await payload.update({
      collection: 'newsletter-sends',
      id: log.id,
      req,
      data: {
        status:
          outcome.failed === 0
            ? 'sent'
            : outcome.failed < outcome.recipients
              ? 'partial'
              : 'failed',
        recipients: outcome.recipients,
        failed: outcome.failed,
        error: outcome.errors.join('\n') || null,
      },
    })
    payload.logger.info(
      `Newsletter for post ${doc.id}: ${outcome.recipients - outcome.failed}/${outcome.recipients} sent.`,
    )
  } catch (error) {
    payload.logger.error({ err: error }, `Newsletter for post ${doc.id} failed`)
    await payload.update({
      collection: 'newsletter-sends',
      id: log.id,
      req,
      data: { status: 'failed', error: String(error).slice(0, 1000) },
    })
  }
  return doc
}
