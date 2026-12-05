'use client'

import { ButtonLink } from '@/components/ui'
import { useDictionary, useLocale } from '@/i18n/client'
import { localePath } from '@/i18n/config'

/**
 * 404 page. Not-found files receive no route params, so the language is read from the URL
 * (which is why this is a Client Component).
 */
export default function NotFound() {
  const locale = useLocale()
  const dict = useDictionary().notFound

  return (
    <div className="wrap py-24 md:py-32">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-4">{dict.title}</h1>
      <p className="mt-4 max-w-[560px]">{dict.body}</p>
      <div className="mt-8 flex flex-wrap gap-3.5">
        <ButtonLink href={localePath(locale, '/blog')}>{dict.blog}</ButtonLink>
        <ButtonLink href={localePath(locale, '/')} kind="ghost">
          {dict.home}
        </ButtonLink>
      </div>
    </div>
  )
}
