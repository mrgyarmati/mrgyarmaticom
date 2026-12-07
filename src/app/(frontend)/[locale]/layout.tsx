import type { Metadata, Viewport } from 'next'

import { Inter, JetBrains_Mono, Rajdhani } from 'next/font/google'
import { notFound } from 'next/navigation'
import React from 'react'

import { Analytics } from '@/components/Analytics'
import { InlineScript } from '@/components/InlineScript'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SiteFooter, SiteHeader } from '@/components/SiteChrome'
import { htmlLang, isLocale, locales, ogLocale, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { mediaUrl } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getSiteSettings } from '@/lib/queries'
import { themeScript } from '@/lib/theme'

import '../globals.css'

// Brand typography (docs/BRAND.md §4): Rajdhani for headings, Inter for body and interface,
// JetBrains Mono for code only. next/font needs literal options; latin-ext carries ő and ű.
const rajdhani = Rajdhani({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  variable: '--font-rajdhani',
  display: 'swap',
})
const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' })
const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains',
  display: 'swap',
})

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> }

/** Both languages are built ahead of time. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const settings = await getSiteSettings(locale)
  const description = settings.description ?? undefined
  const ogImage = mediaUrl(settings.defaultOgImage)

  return {
    metadataBase: new URL(serverUrl),
    title: {
      default: `${settings.siteName} — ${settings.tagline ?? settings.authorName}`,
      template: `%s — ${settings.siteName}`,
    },
    description,
    authors: [{ name: settings.authorName, url: serverUrl }],
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      locale: ogLocale[locale],
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#031d2b' },
    { media: '(prefers-color-scheme: light)', color: '#fdf8ec' },
  ],
}

export default async function RootLayout({ children, params }: Props) {
  const { locale: raw } = await params
  // Anything that is not one of our languages (e.g. /xx/…) is simply not a page.
  if (!isLocale(raw)) notFound()
  const locale = raw
  const dict = getDictionary(locale)

  return (
    <html
      lang={htmlLang[locale]}
      data-theme="dark"
      className={`${rajdhani.variable} ${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={themeScript} />
        {/* Ahrefs Web Analytics: cookieless, so no consent needed. Its origin is in the CSP (next.config.ts). */}
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="5El42RrjfNAR1kdcZhPJ8g"
          async
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-bold focus:text-on-accent"
        >
          {dict.skipToContent}
        </a>
        <LivePreviewListener />
        <SiteHeader locale={locale} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} />
        <Analytics />
      </body>
    </html>
  )
}
