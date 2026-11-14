import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/**
 * Opened by the admin panel's Preview / Live Preview. Requires both the shared secret
 * and a logged-in Payload user before switching the visitor into draft mode.
 */
export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') ?? '/'
  const secret = searchParams.get('secret')

  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return new Response('Invalid preview link.', { status: 403 })
  }
  // Only same-site paths: never redirect to another origin.
  if (!path.startsWith('/') || path.startsWith('//')) {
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
