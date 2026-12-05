'use client'

import { useActionState } from 'react'

import { subscribe, type SubscribeState } from '@/app/(frontend)/actions'
import { useDictionary, useLocale } from '@/i18n/client'

import { Turnstile } from './Turnstile'

const initial: SubscribeState = { status: 'idle', message: '' }

export function NewsletterForm() {
  const locale = useLocale()
  const dict = useDictionary().newsletter
  const [state, action, pending] = useActionState(subscribe, initial)

  if (state.status === 'ok') {
    return (
      <p role="status" className="font-mono text-sm font-bold text-[#fff6ea]">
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
          className="h-[52px] min-w-0 flex-1 rounded-xl bg-[#fff6ea] px-[18px] font-mono text-sm text-[#14181d] placeholder:text-[#7d6f57] focus-visible:outline-[#14181d]"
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
          className="h-[52px] rounded-xl bg-[#14181d] px-6 font-mono text-sm font-bold text-[#fff3e2] transition-opacity hover:opacity-90 focus-visible:outline-[#14181d] disabled:opacity-60"
        >
          {pending ? dict.subscribing : dict.subscribe}
        </button>
      </div>
      <Turnstile attempt={state.at} />
      {state.status === 'error' && (
        <p id="newsletter-error" role="alert" className="mt-2 font-mono text-xs font-bold text-[#fff6ea]">
          {state.message}
        </p>
      )}
    </form>
  )
}
