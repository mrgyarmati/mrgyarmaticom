import { describe, expect, it, vi } from 'vitest'

import { plainText } from '@/lib/content'
import { isAllowedEmbed } from '@/lib/embeds'
import { hashIp, rateLimit } from '@/lib/rate-limit'

describe('embed allowlist', () => {
  it('accepts the built-in hosts over https', () => {
    expect(isAllowedEmbed('https://www.shadertoy.com/embed/abc123')).toBe(true)
    expect(isAllowedEmbed('https://codepen.io/user/embed/xyz')).toBe(true)
    expect(isAllowedEmbed('https://html-classic.itch.zone/html/1/index.html')).toBe(true)
  })

  it('rejects everything else', () => {
    expect(isAllowedEmbed('http://www.shadertoy.com/embed/abc123')).toBe(false) // not https
    expect(isAllowedEmbed('https://evil.example/page')).toBe(false)
    expect(isAllowedEmbed('https://www.shadertoy.com.evil.example/embed')).toBe(false) // look-alike host
    expect(isAllowedEmbed('https://evilcodepen.io/x')).toBe(false)
    expect(isAllowedEmbed('javascript:alert(1)')).toBe(false)
    expect(isAllowedEmbed('data:text/html,<script>alert(1)</script>')).toBe(false)
    expect(isAllowedEmbed('/admin')).toBe(false)
    expect(isAllowedEmbed(undefined)).toBe(false)
  })
})

describe('rateLimit', () => {
  it('allows up to the limit, then refuses until the window passes', () => {
    const key = `test:${Math.random()}`
    expect(rateLimit(key, 2, 50)).toBe(true)
    expect(rateLimit(key, 2, 50)).toBe(true)
    expect(rateLimit(key, 2, 50)).toBe(false)
    expect(rateLimit(key, 2, 50)).toBe(false)
  })

  it('resets after the window', async () => {
    const key = `test:${Math.random()}`
    expect(rateLimit(key, 1, 20)).toBe(true)
    expect(rateLimit(key, 1, 20)).toBe(false)
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(rateLimit(key, 1, 20)).toBe(true)
  })

  it('keeps callers separate', () => {
    expect(rateLimit(`a:${Math.random()}`, 1, 1000)).toBe(true)
    expect(rateLimit(`b:${Math.random()}`, 1, 1000)).toBe(true)
  })
})

describe('hashIp', () => {
  it('is stable, and never contains the address', () => {
    const hash = hashIp('203.0.113.7')
    expect(hash).toBe(hashIp('203.0.113.7'))
    expect(hash).not.toBe(hashIp('203.0.113.8'))
    expect(hash).toMatch(/^[0-9a-f]{32}$/)
    expect(hash).not.toContain('203')
  })
})

describe('plainText (search index)', () => {
  it('collects prose and block text', () => {
    const doc = {
      root: {
        children: [
          { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Coyote time' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'Players press jump late.' }] },
          {
            type: 'block',
            fields: { blockType: 'code', code: 'var coyote_timer := 0.0', filename: 'x' },
          },
          { type: 'block', fields: { blockType: 'callout', title: 'Tip', body: 'Be generous.' } },
        ],
      },
    }
    const text = plainText(doc)
    expect(text).toContain('Coyote time')
    expect(text).toContain('Players press jump late.')
    expect(text).toContain('coyote_timer')
    expect(text).toContain('Be generous.')
  })

  it('handles missing content', () => {
    expect(plainText(null)).toBe('')
    expect(plainText(undefined)).toBe('')
    expect(plainText({})).toBe('')
  })
})

describe('Turnstile verification', () => {
  it('is skipped when not configured', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    const { passesTurnstile } = await import('@/lib/turnstile')
    expect(await passesTurnstile(new FormData())).toBe(true)
    vi.unstubAllEnvs()
  })

  it('refuses a form without a token when configured', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '1x00000000000000000000AA')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA')
    const { passesTurnstile } = await import('@/lib/turnstile')
    expect(await passesTurnstile(new FormData())).toBe(false)
    vi.unstubAllEnvs()
  })
})

describe('ad unit ids', () => {
  it('accepts digits only', async () => {
    const { isAdSlot } = await import('@/lib/analytics')
    expect(isAdSlot('1234567890')).toBe(true)
    expect(isAdSlot('12345')).toBe(false)
    expect(isAdSlot('1234567890"><script>')).toBe(false)
    expect(isAdSlot(null)).toBe(false)
  })
})
