import type { Metadata } from 'next'

import { LegalPage, legalMetadata } from '@/components/LegalPage'
import { toLocale } from '@/i18n/config'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return legalMetadata(toLocale((await params).locale), 'cookies')
}

export default async function Page({ params }: Props) {
  return <LegalPage locale={toLocale((await params).locale)} slug="cookies" />
}
