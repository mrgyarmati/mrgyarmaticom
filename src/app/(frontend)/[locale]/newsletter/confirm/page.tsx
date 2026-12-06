import type { Metadata } from 'next'

import { TokenForm } from '@/components/TokenForm'
import { toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { privacyEmail } from '@/legal'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ token?: string | string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dict = getDictionary(toLocale((await params).locale)).confirmSubscription
  // Personal, token-bearing links: keep them out of search engines.
  return { title: dict.metaTitle, robots: { index: false, follow: false } }
}

export default async function ConfirmSubscriptionPage({ params, searchParams }: Props) {
  const dict = getDictionary(toLocale((await params).locale)).confirmSubscription
  const { token } = await searchParams
  const value = typeof token === 'string' ? token : ''

  return (
    <div className="wrap py-14 md:py-20">
      <div className="max-w-[640px]">
        <p className="eyebrow">{dict.eyebrow}</p>
        <h1 className="h-display mt-4">{dict.title}</h1>
        {value ? (
          <>
            <p className="mt-6">{dict.body}</p>
            <TokenForm token={value} kind="confirm" />
          </>
        ) : (
          <p className="mt-6">{dict.invalid.replace('{email}', privacyEmail)}</p>
        )}
      </div>
    </div>
  )
}
