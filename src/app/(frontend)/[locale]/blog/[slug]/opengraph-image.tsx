import { ImageResponse } from 'next/og'

import { toLocale } from '@/i18n/config'
import { populated } from '@/lib/content'
import { getPostBySlug, getSiteSettings } from '@/lib/queries'
import { socialImage } from '@/lib/seo'

export const alt = 'Post preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Fetch the cover as a data URI; any failure just means a plain card. */
async function loadCover(url: string | undefined): Promise<string | null> {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = res.headers.get('content-type') ?? ''
    // Satori (next/og) can draw JPEG and PNG, not WebP/AVIF.
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null
    const data = Buffer.from(await res.arrayBuffer()).toString('base64')
    return `data:${type};base64,${data}`
  } catch {
    return null
  }
}

/** Generated social card: category, title and site name over the post's cover art. */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const [post, settings] = await Promise.all([
    getPostBySlug(locale, slug),
    getSiteSettings(locale),
  ])
  const title = post?.title ?? settings.siteName
  const category = populated(post?.category)?.name
  const cover = await loadCover(socialImage(post?.seo?.image) ?? socialImage(post?.coverImage))

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#101318',
          color: '#f2efe4',
        }}
      >
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
          <img
            src={cover}
            alt=""
            width={1200}
            height={630}
            style={{ position: 'absolute', inset: 0, objectFit: 'cover' }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background: cover
              ? 'linear-gradient(180deg, rgba(16,19,24,0.72) 0%, rgba(16,19,24,0.94) 70%)'
              : 'transparent',
          }}
        />
        <div
          style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 72,
            borderLeft: '16px solid #ea4650',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              letterSpacing: 6,
              textTransform: 'uppercase',
              color: '#ff8a93',
            }}
          >
            {category ?? 'Blog'}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 60 ? 60 : 74,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -2,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 28,
              color: '#c7cdd6',
            }}
          >
            <span>{settings.siteName}</span>
            <span>{settings.authorName}</span>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
