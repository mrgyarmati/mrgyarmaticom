import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

/**
 * The social card (link previews on Threads, Facebook, X, Discord …), 1200 × 630:
 * a small eyebrow, a red rule, the title, and the avatar with the wordmark at the bottom,
 * on the left of the picture, which fades into the dark navy behind the text.
 * Posts: eyebrow = category, title = post title, picture = cover art.
 * Site card (src/app/og): eyebrow = author, title = tagline, the mascot instead of a picture.
 */
export const cardSize = { width: 1200, height: 630 }

const navy = '#031d2b'
const red = '#e63946'
const ink = '#f6efe2'
const eyebrowColor = '#f0b79a'

// Literal paths, so the deployment's file tracing bundles these files with the function.
const cwd = process.cwd()

// Read once per server instance. Static TTFs: next/og cannot use variable fonts or WOFF2.
type Fonts = NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']
let fonts: Promise<Fonts> | undefined
const loadFonts = () =>
  (fonts ??= Promise.all([
    readFile(join(cwd, 'src/assets/og/Inter-Medium.ttf')),
    readFile(join(cwd, 'src/assets/og/Inter-Bold.ttf')),
    readFile(join(cwd, 'src/assets/og/Rajdhani-Bold.ttf')),
  ]).then(([medium, bold, rajdhani]) => [
    { name: 'Inter', data: medium, weight: 500 as const, style: 'normal' as const },
    { name: 'Inter', data: bold, weight: 700 as const, style: 'normal' as const },
    { name: 'Rajdhani', data: rajdhani, weight: 700 as const, style: 'normal' as const },
  ]))

const dataUri = (file: Promise<Buffer>) =>
  file.then((data) => `data:image/png;base64,${data.toString('base64')}`).catch(() => null)

/** Fetch a picture as a data URI; any failure just means a card without it. */
export async function loadPicture(url: string | undefined): Promise<string | null> {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = res.headers.get('content-type') ?? ''
    // next/og can draw JPEG and PNG, not WebP/AVIF.
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null
    const data = Buffer.from(await res.arrayBuffer()).toString('base64')
    return `data:${type};base64,${data}`
  } catch {
    return null
  }
}

/** Long titles step down so they still fit in about three lines. */
const titleSize = (title: string) =>
  title.length > 80 ? 50 : title.length > 60 ? 58 : title.length > 42 ? 66 : 78

export async function socialCard({
  eyebrow,
  title,
  wordmark,
  picture,
  mascot = false,
}: {
  eyebrow?: string | null
  title: string
  /** The site name, set as the wordmark (uppercase Rajdhani, docs/BRAND.md). */
  wordmark: string
  /** Data URI of the background picture (see `loadPicture`). */
  picture?: string | null
  /** Show the mascot on the right (the site card, which has no picture). */
  mascot?: boolean
}) {
  const [fontList, avatar, mascotImage] = await Promise.all([
    loadFonts(),
    dataUri(readFile(join(cwd, 'public/avatar.png'))),
    mascot ? dataUri(readFile(join(cwd, 'public/mrgyarmati-mascot-transparent.png'))) : null,
  ])

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        background: navy,
        fontFamily: 'Inter',
        color: ink,
      }}
    >
      {picture && (
        // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
        <img
          src={picture}
          alt=""
          width={cardSize.width}
          height={cardSize.height}
          style={{ position: 'absolute', inset: 0, objectFit: 'cover' }}
        />
      )}
      {picture && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: cardSize.width,
            height: cardSize.height,
            display: 'flex',
            backgroundImage:
              'linear-gradient(90deg, rgba(3,29,43,0.97) 0%, rgba(3,29,43,0.9) 34%, rgba(3,29,43,0.45) 60%, rgba(3,29,43,0) 82%)',
          }}
        />
      )}
      {mascotImage && (
        // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
        <img
          src={mascotImage}
          alt=""
          width={500}
          height={500}
          style={{ position: 'absolute', right: 40, bottom: 0 }}
        />
      )}

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 720,
          height: '100%',
          padding: '72px 0 64px 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {eyebrow && (
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: 5,
                textTransform: 'uppercase',
                color: eyebrowColor,
              }}
            >
              {eyebrow}
            </div>
          )}
          <div style={{ display: 'flex', width: 64, height: 5, marginTop: 28, background: red }} />
          <div
            style={{
              display: 'flex',
              marginTop: 40,
              fontSize: titleSize(title),
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          {avatar && (
            // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
            <img src={avatar} alt="" width={52} height={52} style={{ borderRadius: 26 }} />
          )}
          <div
            style={{
              display: 'flex',
              width: 2,
              height: 34,
              margin: '0 22px',
              background: 'rgba(246,239,226,0.45)',
            }}
          />
          <div
            style={{
              display: 'flex',
              fontFamily: 'Rajdhani',
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: 'uppercase',
            }}
          >
            {wordmark}
          </div>
        </div>
      </div>
    </div>,
    { ...cardSize, fonts: fontList },
  )
}
