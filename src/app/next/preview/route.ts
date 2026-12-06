import config from '@payload-config'
import { createHash, timingSafeEqual } from 'crypto'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Constant-time comparison (hashing first so the lengths always match). */
function sameSecret(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false
  const a = createHash('sha256').update(given).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

/** Only same-site paths: never redirect to another origin. */
function isSafePath(path: string): boolean {
  return (
    path.startsWith('/') && !path.startsWith('//') && !path.includes('\\') && !/[\r\n]/.test(path)
  )
}

/**
 * Opened by the admin panel's Preview / Live Preview. Requires both the shared secret
 * and a logged-in Payload user before switching the visitor into draft mode.
 */
export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') ?? '/'

  if (!sameSecret(searchParams.get('secret'), process.env.PREVIEW_SECRET)) {
    return new Response('Invalid preview link.', { status: 403 })
  }
  if (!isSafePath(path)) {
    return new Response('Invalid preview path.', { status: 400 })
  }

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const draft = await draftMode()

  if (!user) {
    draft.disable()
    return new Response('Log in to the admin panel to preview drafts.', { status: 403 })
  }

  draft.enable()
  redirect(path)
}
