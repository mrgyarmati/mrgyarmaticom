import Image from 'next/image'

import type { Media } from '@/payload-types'

import { serverUrl } from '@/lib/preview'

import { FillImage } from './FillImage'

/** Payload returns absolute URLs for local uploads; next/image wants them root-relative. */
export function mediaSrc(url: string): string {
  return url.startsWith(serverUrl) ? url.slice(serverUrl.length) : url
}

type Props = {
  media: number | Media | null | undefined
  /** Fill the (relative, sized) parent and crop around the focal point. */
  fill?: boolean
  sizes: string
  priority?: boolean
  className?: string
  /** Override alt text, e.g. '' when the image is decorative next to a title. */
  alt?: string
}

export function MediaImage({ media, fill, sizes, priority, className, alt }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const src = mediaSrc(media.url)
  const altText = alt ?? media.alt

  if (media.mimeType?.startsWith('video/')) {
    return (
      <video
        src={src}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={altText}
      />
    )
  }

  if (fill) {
    return (
      <FillImage
        src={src}
        alt={altText}
        sizes={sizes}
        priority={priority}
        className={className ?? 'object-cover'}
        style={{ objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%` }}
      />
    )
  }

  return (
    <Image
      src={src}
      alt={altText}
      width={media.width ?? 1600}
      height={media.height ?? 900}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  )
}
