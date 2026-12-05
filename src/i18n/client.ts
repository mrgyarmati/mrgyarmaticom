'use client'

import { usePathname } from 'next/navigation'

import { type Locale, splitLocale } from './config'
import { type Dictionary, getDictionary } from './dictionaries'

/**
 * Language of the current page, for Client Components. Derived from the URL, which gives
 * the same answer during server rendering (`/hu/blog`, `/en/blog`) and in the browser
 * (`/blog`, `/en/blog`), so there is no hydration mismatch.
 */
export function useLocale(): Locale {
  return splitLocale(usePathname() ?? '/').locale
}

export function useDictionary(): Dictionary {
  return getDictionary(useLocale())
}

/** The current path without its language prefix, e.g. `/blog/some-post`. */
export function useNeutralPath(): string {
  return splitLocale(usePathname() ?? '/').path
}
