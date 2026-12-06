'use client'

import { useActionState } from 'react'

import { type FormState, unsubscribe } from '@/app/(frontend)/actions'
import { useDictionary, useLocale } from '@/i18n/client'

const initial: FormState = { status: 'idle', message: '' }

/** A button, not an automatic action: opening the link alone never unsubscribes anyone. */
export function UnsubscribeForm({ token }: { token: string }) {
  const locale = useLocale()
  const dict = useDictionary().unsubscribe
  const [state, action, pending] = useActionState(unsubscribe, initial)

  if (state.status === 'ok') {
    return (
      <p role="status" className="mt-8 font-sans text-[15px] font-bold text-ink">
        {state.message}
      </p>
    )
  }

  return (
    <form action={action} className="mt-8">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-[50px] items-center justify-center rounded-xl bg-accent px-6 font-sans text-sm font-bold text-on-accent transition-colors hover:brightness-110 disabled:opacity-60"
      >
        {dict.confirm}
      </button>
      {state.status === 'error' && (
        <p role="alert" className="mt-4 font-sans text-sm text-ink">
          {state.message}
        </p>
      )}
    </form>
  )
}
