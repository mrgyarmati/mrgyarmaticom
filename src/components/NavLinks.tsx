'use client'

import Link from 'next/link'

import { useLocale, useNeutralPath } from '@/i18n/client'
import { localizeHref } from '@/i18n/config'

/** `links` carry language-neutral hrefs (`/blog`); the language prefix is added here. */
export function NavLinks({ links }: { links: { label: string; href: string }[] }) {
  const locale = useLocale()
  const path = useNeutralPath()

  return (
    <ul className="flex items-center gap-4 sm:gap-7">
      {links.map(({ label, href }) => {
        const active = href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)
        return (
          <li key={href}>
            <Link
              href={localizeHref(locale, href)}
              aria-current={active ? 'page' : undefined}
              className={`relative block py-2 font-mono text-sm transition-colors hover:text-ink ${
                active ? 'font-bold text-ink' : 'font-medium text-secondary'
              }`}
            >
              {label}
              {active && (
                <span className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
