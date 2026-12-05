'use client'

import { useEffect, useRef } from 'react'

import { turnstileSiteKey } from '@/lib/analytics'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string
      remove: (id: string) => void
    }
    onTurnstileReady?: () => void
  }
}

let scriptRequested = false
const waiting = new Set<() => void>()

function whenReady(callback: () => void) {
  if (window.turnstile) return callback()
  waiting.add(callback)
  if (scriptRequested) return
  scriptRequested = true
  window.onTurnstileReady = () => {
    waiting.forEach((fn) => fn())
    waiting.clear()
  }
  const script = document.createElement('script')
  script.src =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileReady'
  script.async = true
  document.head.appendChild(script)
}

/**
 * Cloudflare's human check. Place inside a <form>: it adds a hidden `cf-turnstile-response`
 * field that the server action verifies. Renders nothing when Turnstile is not configured.
 * Change `attempt` after a failed submit to get a fresh token (each token works once).
 */
export function Turnstile({ attempt = 0 }: { attempt?: number }) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!turnstileSiteKey) return
    let widgetId: string | undefined
    let cancelled = false

    const render = () => {
      if (cancelled || !container.current || !window.turnstile) return
      widgetId = window.turnstile.render(container.current, {
        sitekey: turnstileSiteKey,
        theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
        // Only takes up space when Cloudflare decides the visitor must interact.
        appearance: 'interaction-only',
      })
    }
    whenReady(render)

    return () => {
      cancelled = true
      waiting.delete(render)
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
    }
  }, [attempt])

  if (!turnstileSiteKey) return null
  return <div ref={container} />
}
