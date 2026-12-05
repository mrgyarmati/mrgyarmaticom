import { analytics } from '@/lib/analytics'

export const dynamic = 'force-static'

/**
 * /ads.txt — tells ad buyers that Google is authorised to sell this site's ad space.
 * AdSense asks for it; it is generated from NEXT_PUBLIC_ADSENSE_CLIENT so it cannot drift.
 */
export function GET(): Response {
  if (!analytics.adsenseClient) return new Response('Not found', { status: 404 })
  const publisher = analytics.adsenseClient.replace(/^ca-/, '')
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
