import { type NextRequest, NextResponse } from 'next/server'

import { deleteExpiredSignups } from '@/lib/subscription'

/**
 * Daily housekeeping, called by the Vercel cron (vercel.json), which sends
 * `Authorization: Bearer $CRON_SECRET`. Deletes newsletter sign-ups whose confirmation link
 * expired without being clicked.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new NextResponse(null, { status: 401 })
  }
  const deleted = await deleteExpiredSignups()
  if (deleted) console.info(`[cleanup] deleted ${deleted} expired newsletter sign-up(s)`)
  return NextResponse.json({ deleted })
}
