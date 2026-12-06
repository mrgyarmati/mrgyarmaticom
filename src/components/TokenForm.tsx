'use client'

import { useActionState } from 'react'

import { confirmSubscription, type FormState, unsubscribe } from '@/app/(frontend)/actions'
import { useDictionary, useLocale } from '@/i18n/client'

const initial: FormState = { status: 'idle', message: '' }
const actions = { unsubscribe, confirm: confirmSubscription }

/**
 * A button, not an automatic action: email scanners open links to check them, so opening a
 * link alone never unsubscribes or confirms anyone.
 */
export function TokenForm({ token, kind }: { token: string; kind: keyof typeof actions }) {
  const locale = useLocale()
  const dict = useDictionary()
  const label = kind === 'confirm' ? dict.confirmSubscription.confirm : dict.unsubscribe.confirm
  const [state, action, pending] = useActionState(actions[kind], initial)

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
        {label}
      </button>
      {state.status === 'error' && (
        <p role="alert" className="mt-4 font-sans text-sm text-ink">
          {state.message}
        </p>
      )}
    </form>
  )
}
