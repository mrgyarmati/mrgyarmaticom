'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { type FormState, submitComment } from '@/app/(frontend)/actions'
import { useDictionary, useLocale } from '@/i18n/client'
import { localePath } from '@/i18n/config'

import { Turnstile } from './Turnstile'
import { buttonClass } from './ui'

const initial: FormState = { status: 'idle', message: '' }
const field =
  'w-full rounded-xl border border-line-strong bg-card px-4 py-3 font-sans text-[15px] text-ink placeholder:text-muted'

export function CommentForm({ postId }: { postId: number }) {
  const locale = useLocale()
  const dict = useDictionary().comments
  const [state, action, pending] = useActionState(submitComment, initial)

  if (state.status === 'ok') {
    return (
      <p
        role="status"
        className="mt-8 rounded-xl border border-ok-line bg-ok-wash px-5 py-4 text-ok-text"
      >
        {state.message}
      </p>
    )
  }

  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="post" value={postId} />
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot for bots; hidden from people and assistive tech. */}
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] size-px opacity-0"
      />
      <div>
        <label htmlFor="comment-name" className="label-caps mb-2 block">
          {dict.name}
        </label>
        <input
          id="comment-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          className={`${field} max-w-[320px]`}
        />
      </div>
      <div>
        <label htmlFor="comment-body" className="label-caps mb-2 block">
          {dict.comment}
        </label>
        <textarea
          id="comment-body"
          name="body"
          required
          minLength={3}
          maxLength={2000}
          rows={5}
          aria-describedby="comment-note"
          className={field}
        />
      </div>
      <Turnstile attempt={state.at} />
      {state.status === 'error' && (
        <p role="alert" className="text-[15px] font-semibold text-accent-text">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass('primary')}>
          {pending ? dict.sending : dict.post}
        </button>
        <p id="comment-note" className="meta max-w-[420px]">
          {dict.note}{' '}
          <Link
            href={localePath(locale, '/privacy')}
            className="underline underline-offset-2 hover:text-ink"
          >
            {dict.privacy}
          </Link>
        </p>
      </div>
    </form>
  )
}
