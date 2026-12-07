import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { isLocale, locales } from '@/i18n/config'
import { getSiteSettings } from '@/lib/queries'
import { socialImage } from '@/lib/seo'

/**
 * The site's default social card, one per language: /og/hu.png and /og/en.png. Pages without an
 * image of their own (home, lists, legal pages) share it; see `pageMetadata` in src/lib/seo.ts.
 * A "Default social image" set in Site settings is served instead of the generated card.
 * Outside the [locale] tree on purpose, so the URL has no language prefix to redirect.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ file: `${locale}.png` }))
}

const size = { width: 1200, height: 630 }

/** The editor's own image, if it loads as a format social sites accept. */
async function loadImage(url: string | undefined) {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok || !/^image\/(jpeg|png|webp)/.test(type)) return null
    return { type, data: await res.arrayBuffer() }
  } catch {
    return null
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const code = (await params).file.replace(/\.png$/, '')
  if (!isLocale(code)) return new Response('Not found', { status: 404 })
  const settings = await getSiteSettings(code)
  const own = await loadImage(socialImage(settings.defaultOgImage))
  if (own) return new Response(own.data, { headers: { 'content-type': own.type } })
  const mascot = await readFile(join(process.cwd(), 'public/mrgyarmati-mascot-transparent.png'))
    .then((data) => `data:image/png;base64,${data.toString('base64')}`)
    .catch(() => null)
  const tagline = settings.tagline || ''

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        background: '#031d2b',
        color: '#f1faee',
        borderLeft: '16px solid #e63946',
        padding: '72px 56px 72px 72px',
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ display: 'flex', fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>
          {settings.siteName}
        </div>
        {tagline && (
          <div style={{ display: 'flex', fontSize: 40, lineHeight: 1.3, color: '#cddbe0' }}>
            {tagline}
          </div>
        )}
        <div
          style={{
            display: 'flex',
            marginTop: 20,
            fontSize: 28,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#ff8a93',
          }}
        >
          {settings.authorName}
        </div>
      </div>
      {mascot && (
        // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
        <img src={mascot} alt="" width={420} height={420} style={{ marginLeft: 32 }} />
      )}
    </div>,
    size,
  )
}
