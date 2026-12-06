'use client'

import { useId, useState } from 'react'

import { useDictionary, useLocale } from '@/i18n/client'
import { localePath } from '@/i18n/config'

import { Icon } from '../Icons'

type Props = {
  /** The third-party page to frame once the visitor asks for it. */
  src: string
  title: string
  ratio?: string
  /** A preview image from this site's own storage. Never a remote (e.g. YouTube) thumbnail. */
  poster?: { src: string; alt?: string | null } | null
  /** `youtube` adds autoplay on load and uses the YouTube wording. */
  kind: 'youtube' | 'embed'
  className?: string
  sandbox?: string
}

/**
 * Third-party players and embeds load only after a deliberate click: until then the page makes
 * no request to the provider (no iframe, API, script or thumbnail). A short notice next to the
 * button says what loading it does, with a link to the Cookie and External Content Policy.
 */
export function ClickToLoad({
  src,
  title,
  ratio = '16/9',
  poster,
  kind,
  className,
  sandbox,
}: Props) {
  const dict = useDictionary().blocks
  const locale = useLocale()
  const [loaded, setLoaded] = useState(false)
  const noticeId = useId()
  const host = hostOf(src)

  const frameClass = `w-full rounded-xl border border-line bg-code-bg ${className ?? ''}`

  if (loaded) {
    const url = kind === 'youtube' ? withParam(src, 'autoplay', '1') : src
    return (
      <iframe
        src={url}
        title={title}
        className={frameClass}
        style={{ aspectRatio: ratio }}
        sandbox={sandbox}
        allow="autoplay; fullscreen; picture-in-picture; gamepad; xr-spatial-tracking"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        // Keyboard and screen-reader users land in the player they just asked for.
        ref={(frame) => frame?.focus()}
        tabIndex={-1}
      />
    )
  }

  return (
    <div className={`relative overflow-hidden ${frameClass}`} style={{ aspectRatio: ratio }}>
      {poster?.src && (
        // eslint-disable-next-line @next/next/no-img-element -- own-storage preview; may be a video still
        <img
          src={poster.src}
          alt=""
          className="absolute inset-0 size-full object-cover"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#031d2b]/85 p-5 text-center">
        <button
          type="button"
          onClick={() => setLoaded(true)}
          aria-describedby={noticeId}
          className="inline-flex h-[50px] items-center justify-center gap-2.5 rounded-xl bg-accent px-6 font-sans text-sm font-bold text-on-accent transition-colors hover:brightness-110"
        >
          <Icon name="play" size={16} />
          {kind === 'youtube' ? dict.play(title) : dict.loadEmbed(title)}
        </button>
        <p id={noticeId} className="max-w-[440px] font-sans text-xs leading-5 text-[#f1faee]">
          {kind === 'youtube' ? dict.videoNotice : dict.embedNotice(host)}{' '}
          <a
            href={`${localePath(locale, '/cookies')}#${policySection[locale]}`}
            className="underline underline-offset-2 hover:no-underline"
          >
            {dict.moreInfo}
          </a>
        </p>
      </div>
    </div>
  )
}

/** Heading ids of "4. YouTube videos" in the cookie policy (see headingId in LegalText). */
const policySection = { hu: '4-youtube-videok', en: '4-youtube-videos' } as const

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function withParam(url: string, key: string, value: string): string {
  try {
    const u = new URL(url)
    u.searchParams.set(key, value)
    return u.toString()
  } catch {
    return url
  }
}
