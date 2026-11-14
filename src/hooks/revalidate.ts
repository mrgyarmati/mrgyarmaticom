import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { revalidatePath } from 'next/cache'

/**
 * The site is small, so any content change simply invalidates every cached page
 * (home, archives, RSS, sitemap). Pages re-render on the next request.
 * Pass `context: { disableRevalidate: true }` from scripts running outside Next.js.
 */
function revalidateEverything(req: PayloadRequest, reason: string) {
  if (req.context?.disableRevalidate) return
  try {
    revalidatePath('/', 'layout')
    req.payload.logger.info(`Revalidated site: ${reason}`)
  } catch {
    // Not inside a Next.js request (CLI, seed script) — nothing to revalidate.
  }
}

/** For collections with drafts: only published changes affect the public site. */
export const revalidatePublished: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req,
  collection,
}) => {
  if (doc?._status === 'published' || previousDoc?._status === 'published') {
    revalidateEverything(req, `${collection.slug} changed`)
  }
  return doc
}

export const revalidateAlways: CollectionAfterChangeHook = ({ doc, req, collection }) => {
  revalidateEverything(req, `${collection.slug} changed`)
  return doc
}

export const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc, req, collection }) => {
  revalidateEverything(req, `${collection.slug} deleted`)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req, global }) => {
  revalidateEverything(req, `${global.slug} changed`)
  return doc
}
