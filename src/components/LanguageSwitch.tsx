'use client'

import type { MouseEvent } from 'react'

import { useDictionary, useLocale, useNeutralPath } from '@/i18n/client'
import { htmlLang, type Locale, localePath } from '@/i18n/config'

/**
 * Links to the same page in the other language. Slugs are per language, so on click it follows
 * the page's own hreflang link (set in the page metadata, which knows the translated slug).
 * The plain href keeps the current path; if that slug belongs to the other language, the page
 * redirects to the right one, so it also works without JavaScript.
 * A full page load: the new <html lang> is what assistive technology and translation tools expect.
 */
export function LanguageSwitch() {
  const locale = useLocale()
  const path = useNeutralPath()
  const dict = useDictionary()
  const other: Locale = locale === 'hu' ? 'en' : 'hu'

  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    // After client-side navigation the previous page's links can linger, so only trust a set
    // whose own-language link is this page. Otherwise the plain href (and its redirect) is used.
    const pathOf = (el: HTMLLinkElement) => decodeURI(new URL(el.href, window.location.href).pathname)
    const here = decodeURI(window.location.pathname)
    const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')]
    const mine = links.findIndex(
      (el) => el.hreflang === htmlLang[locale] && pathOf(el) === here,
    )
    // Each page's set is rendered together: take the nearest link in the other language.
    const link =
      mine < 0
        ? undefined
        : links
            .map((el, i) => ({ el, distance: Math.abs(i - mine) }))
            .filter(({ el }) => el.hreflang === htmlLang[other])
            .sort((a, b) => a.distance - b.distance)[0]?.el
    if (!link?.href) return
    const target = new URL(link.href, window.location.href)
    event.preventDefault()
    // A full load on purpose (new <html lang>), like the plain link it replaces.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`${target.pathname}${window.location.search}${window.location.hash}`)
  }

  return (
    <a
      href={localePath(other, path)}
      onClick={follow}
      hrefLang={htmlLang[other]}
      lang={htmlLang[other]}
      aria-label={dict.nav.switchToLabel}
      title={dict.nav.switchToLabel}
      className="ml-1 grid h-8 place-items-center rounded-md border border-line-strong px-2 font-sans text-xs font-bold text-secondary uppercase transition-colors hover:text-ink"
    >
      {other}
    </a>
  )
}
