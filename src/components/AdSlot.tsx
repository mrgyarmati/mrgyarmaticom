'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'

import { useDictionary } from '@/i18n/client'
import { analytics, isAdSlot } from '@/lib/analytics'
import { adsAllowed, loadAdsense, subscribeConsent } from '@/lib/google-client'

type Props = {
  /** AdSense ad unit id (the number shown as data-ad-slot in AdSense). */
  slot: string | null | undefined
  /** 'auto' = responsive display unit; 'in-article' = fluid unit made for the middle of a post. */
  layout?: 'auto' | 'in-article' | null
  className?: string
}

/**
 * One AdSense ad unit. Renders nothing at all unless AdSense is configured and the slot id
 * is valid. Until Google actually fills it, the unit takes up no space and has no label;
 * if Google returns no ad it is hidden (see `.ad-slot` in globals.css).
 */
export function AdSlot({ slot, layout = 'auto', className = '' }: Props) {
  const dict = useDictionary()
  const ins = useRef<HTMLModElement>(null)
  const allowed = useSyncExternalStore(subscribeConsent, adsAllowed, () => false)

  useEffect(() => {
    const el = ins.current
    // Each <ins> may be requested exactly once.
    if (!allowed || !el || el.dataset.requested) return
    el.dataset.requested = 'true'
    loadAdsense()
    try {
      ;(window.adsbygoogle = window.adsbygoogle ?? []).push({})
    } catch {
      // An ad blocker replaced the queue; the slot just stays collapsed.
    }
  }, [allowed])

  if (!analytics.adsenseClient || !isAdSlot(slot)) return null

  const inArticle = layout === 'in-article'

  return (
    <aside className={`ad-slot ${className}`} aria-label={dict.ads.label}>
      <p className="ad-label">{dict.ads.label}</p>
      <ins
        ref={ins}
        className="adsbygoogle"
        style={{ display: 'block', textAlign: inArticle ? 'center' : undefined }}
        data-ad-client={analytics.adsenseClient}
        data-ad-slot={slot}
        data-ad-format={inArticle ? 'fluid' : 'auto'}
        {...(inArticle
          ? { 'data-ad-layout': 'in-article' }
          : { 'data-full-width-responsive': 'true' })}
      />
    </aside>
  )
}
