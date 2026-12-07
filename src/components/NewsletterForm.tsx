'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { subscribe, type SubscribeState } from '@/app/(frontend)/actions'
import { useDictionary, useLocale } from '@/i18n/client'
import { localePath } from '@/i18n/config'

import { Turnstile } from './Turnstile'

const initial: SubscribeState = { status: 'idle', message: '' }

export function NewsletterForm() {
  const locale = useLocale()
  const dict = useDictionary().newsletter
  const [state, action, pending] = useActionState(subscribe, initial)

  if (state.status === 'ok') {
    return (
      <p role="status" className="font-sans text-sm font-bold text-[#f1faee]">
        {state.message}
      </p>
    )
  }

  return (
    <form action={action} className="w-full max-w-[416px]" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          {dict.emailLabel}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-describedby={state.status === 'error' ? 'newsletter-error' : undefined}
          aria-invalid={state.status === 'error'}
          // Stacked on phones: no flex-1 there (Safari would shrink the field to nothing), and
          // 16px text so iOS does not zoom in on focus.
          className="h-[52px] min-w-0 rounded-xl bg-[#f1faee] px-[18px] font-sans text-base text-[#031d2b] sm:flex-1 sm:text-sm placeholder:text-[#5d7583] focus-visible:outline-[#031d2b]"
        />
        {/* Honeypot for bots; hidden from people and assistive tech. */}
        <input
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] size-px opacity-0"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-[52px] rounded-xl bg-[#031d2b] px-6 font-sans text-sm font-bold text-[#f1faee] transition-opacity hover:opacity-90 focus-visible:outline-[#031d2b] disabled:opacity-60"
        >
          {pending ? dict.subscribing : dict.subscribe}
        </button>
      </div>
      {/* Separate, unticked opt-in (PECR): submitting an address alone is not consent. */}
      <div className="mt-3.5 flex items-start gap-2.5">
        <input
          id="newsletter-consent"
          name="consent"
          type="checkbox"
          value="yes"
          required
          className="mt-0.5 size-4 shrink-0 accent-[#031d2b] focus-visible:outline-[#031d2b]"
        />
        <label htmlFor="newsletter-consent" className="font-sans text-xs leading-5 text-[#f1faee]">
          {dict.consent}{' '}
          <Link
            href={localePath(locale, '/privacy')}
            className="font-bold underline underline-offset-2 hover:no-underline"
          >
            {dict.privacy}
          </Link>
        </label>
      </div>
      <Turnstile attempt={state.at} />
      {state.status === 'error' && (
        <p
          id="newsletter-error"
          role="alert"
          className="mt-2 font-sans text-xs font-bold text-[#f1faee]"
        >
          {state.message}
        </p>
      )}
    </form>
  )
}
