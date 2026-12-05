import Image from 'next/image'

/**
 * The brand mascot, shown as the bare transparent artwork directly on the page background
 * (docs/BRAND.md §2: "Mascot without background — on cream or dark-navy backgrounds"),
 * with an optional caption underneath.
 */
export function Mascot({
  alt,
  caption,
  sizes,
  className = '',
}: {
  alt: string
  caption?: string | null
  /** Rendered width hint for the image, e.g. "(min-width: 480px) 400px, 90vw". */
  sizes: string
  className?: string
}) {
  return (
    <figure className={className}>
      <Image
        src="/mrgyarmati-mascot-transparent.png"
        alt={alt}
        width={1024}
        height={1024}
        priority
        sizes={sizes}
        className="aspect-square w-full object-contain"
      />
      {caption && (
        <figcaption className="pt-2 text-center font-sans text-xs leading-6 font-medium text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
