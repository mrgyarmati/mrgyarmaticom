import { type NextRequest, NextResponse } from 'next/server'

import { unsubscribeByToken } from '@/lib/unsubscribe'

/**
 * One-click unsubscribe (RFC 8058), the target of the List-Unsubscribe header in new-post
 * emails. Mail apps POST here with `List-Unsubscribe=One-Click`; no page, no confirmation.
 * A plain visit (GET) goes to the confirmation page instead, so link scanners that open
 * every URL in an email cannot unsubscribe anyone.
 */
export async function POST(request: NextRequest) {
  const ok = await unsubscribeByToken(request.nextUrl.searchParams.get('token'))
  return new NextResponse(null, { status: ok ? 200 : 404 })
}

export function GET(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = '/unsubscribe'
  return NextResponse.redirect(url, 303)
}
