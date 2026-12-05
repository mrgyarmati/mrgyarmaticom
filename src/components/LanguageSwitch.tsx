'use client'

import { useDictionary, useLocale, useNeutralPath } from '@/i18n/client'
import { htmlLang, type Locale, localePath } from '@/i18n/config'

/**
 * Links to the same page in the other language (slugs are shared, so the path is identical
 * apart from the /en prefix). A plain <a>: switching language reloads the page with the new
 * <html lang>, which is what assistive technology and translation tools expect.
 */
export function LanguageSwitch() {
  const locale = useLocale()
  const path = useNeutralPath()
  const dict = useDictionary()
  const other: Locale = locale === 'hu' ? 'en' : 'hu'

  return (
    <a
      href={localePath(other, path)}
      hrefLang={htmlLang[other]}
      lang={htmlLang[other]}
      aria-label={dict.nav.switchToLabel}
      title={dict.nav.switchToLabel}
      className="ml-1 grid h-8 place-items-center rounded-md border border-line-strong px-2 font-mono text-xs font-bold text-secondary uppercase transition-colors hover:text-ink"
    >
      {other}
    </a>
  )
}
