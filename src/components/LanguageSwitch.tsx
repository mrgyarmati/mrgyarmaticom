'use client'

import { useDictionary, useLocale, useNeutralPath } from '@/i18n/client'
import { htmlLang, type Locale, localePath } from '@/i18n/config'

/**
 * Links to the same page in the other language. `translated` lists the pages whose slug
 * differs between the languages, so those link straight to the translated slug; every other
 * page keeps its path. (A stale slug would still work: the page redirects to the right one.)
 * A plain link, so a full page load: the new <html lang> is what assistive technology and
 * translation tools expect.
 */
export function LanguageSwitch({ translated }: { translated: Record<Locale, string>[] }) {
  const locale = useLocale()
  const path = useNeutralPath()
  const dict = useDictionary()
  const other: Locale = locale === 'hu' ? 'en' : 'hu'
  const target = translated.find((paths) => paths[locale] === path)?.[other] ?? path

  return (
    <a
      href={localePath(other, target)}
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
