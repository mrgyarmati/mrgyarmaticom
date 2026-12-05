import Image from 'next/image'

/**
 * The brand mascot in its standard setting (docs/BRAND.md §2): the transparent artwork on
 * Gyarmati Red with the cream ring behind the head, in a cream frame with an optional caption.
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
    <figure className={`rounded-[28px] bg-cream p-3.5 ${className}`}>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-brand-red">
        <div
          aria-hidden="true"
          className="absolute top-[7%] left-1/2 aspect-square w-[66%] -translate-x-1/2 rounded-full bg-cream"
        />
        <Image
          src="/mrgyarmati-mascot-transparent.png"
          alt={alt}
          width={1024}
          height={1024}
          priority
          sizes={sizes}
          className="relative size-full object-contain"
        />
      </div>
      {caption && (
        <figcaption className="pt-3 text-center font-sans text-xs leading-6 font-semibold text-navy">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
