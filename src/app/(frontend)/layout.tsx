import type { Metadata, Viewport } from 'next'

import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import React from 'react'

import { Analytics } from '@/components/Analytics'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SiteFooter, SiteHeader } from '@/components/SiteChrome'
import { mediaUrl } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getSiteSettings } from '@/lib/queries'
import { themeScript } from '@/lib/theme'

import './globals.css'

const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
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
    alternates: { types: { 'application/rss+xml': '/rss.xml' } },
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      locale: 'en_GB',
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#101318' },
    { media: '(prefers-color-scheme: light)', color: '#faf7f0' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      data-theme="dark"
      className={`${grotesk.variable} ${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:font-bold focus:text-on-accent"
        >
          Skip to content
        </a>
        <LivePreviewListener />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  )
}
