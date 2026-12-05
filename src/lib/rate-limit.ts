import { createHash } from 'crypto'
import { headers } from 'next/headers'

/**
 * Small fixed-window rate limiter held in memory.
 *
 * On serverless hosting each instance keeps its own counters, so this is a brake on
 * casual abuse (form spam, search hammering), not a guarantee. Volumetric attacks are
 * the hosting firewall's job; public writes are additionally moderated or de-duplicated.
 */
const buckets = new Map<string, { count: number; resetAt: number }>()
const MAX_KEYS = 5000

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
      // Still full of live keys: drop the oldest entries rather than grow without bound.
      if (buckets.size >= MAX_KEYS) {
        let excess = buckets.size - MAX_KEYS + 1
        for (const k of buckets.keys()) {
          if (excess-- <= 0) break
          buckets.delete(k)
        }
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }

  bucket.count += 1
  return bucket.count <= limit
}

/** The caller's address as reported by the hosting proxy. */
export async function clientIp(): Promise<string> {
  const h = await headers()
  // Vercel sets x-real-ip itself; x-forwarded-for's first hop is the client behind a trusted proxy.
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

/** Stable pseudonymous id for an address, so raw IPs are never stored. */
export function hashIp(ip: string): string {
  return createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${ip}`)
    .digest('hex')
    .slice(0, 32)
}

/** Convenience: limit an action per caller. Returns false when the caller should be refused. */
export async function allow(action: string, limit: number, windowMs: number): Promise<boolean> {
  return rateLimit(`${action}:${hashIp(await clientIp())}`, limit, windowMs)
}
