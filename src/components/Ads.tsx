import type { AdBlock as AdBlockData } from '@/payload-types'

import type { Locale } from '@/i18n/config'

import { analytics } from '@/lib/analytics'
import { getSiteSettings } from '@/lib/queries'

import { AdSlot } from './AdSlot'

type Placement = 'home' | 'blog' | 'postTop' | 'postBottom'

/**
 * A fixed ad position on the site. Which ad unit (if any) goes there is set in
 * Admin → Site settings → Ads; an empty field means no ad and no reserved space.
 */
export async function AdPlacement({
  place,
  locale,
  className,
}: {
  place: Placement
  locale: Locale
  className?: string
}) {
  if (!analytics.adsenseClient) return null
  const { ads } = await getSiteSettings(locale)
  if (!ads?.enabled) return null
  return <AdSlot slot={ads[place]} className={className} />
}

/** The "Ad" block inside a post: its own ad unit id, or the default in-article unit from settings. */
export async function AdBlock({ slot, layout, locale }: AdBlockData & { locale: Locale }) {
  if (!analytics.adsenseClient) return null
  const { ads } = await getSiteSettings(locale)
  if (!ads?.enabled) return null
  return <AdSlot slot={slot || ads.inArticle} layout={layout} />
}
