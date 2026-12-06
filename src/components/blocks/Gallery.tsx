'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { useDictionary } from '@/i18n/client'

import { Icon } from '../Icons'

export type GalleryItem = {
  src: string
  alt: string
  caption?: string | null
  width: number
  height: number
}

/** Thumbnails that open a native <dialog> lightbox (Esc and backdrop click close it). */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const dict = useDictionary().blocks
  const [open, setOpen] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = open === null ? null : items[open]

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open !== null && !el.open) el.showModal()
    if (open === null && el.open) el.close()
  }, [open])

  const step = (delta: number) =>
    setOpen((i) => (i === null ? i : (i + delta + items.length) % items.length))

  return (
    <>
      <div className={`grid gap-4 ${items.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {items.map((item, i) => (
          <figure key={item.src} className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="block w-full cursor-zoom-in overflow-hidden rounded-[10px] border border-line"
              aria-label={dict.enlarge(item.alt)}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 640px) 320px, 100vw"
                className={items.length > 1 ? 'aspect-[312/196] w-full object-cover' : 'w-full'}
              />
            </button>
            {item.caption && <figcaption className="meta text-center">{item.caption}</figcaption>}
          </figure>
        ))}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        className="m-auto max-h-[92vh] max-w-[94vw] bg-transparent p-0 backdrop:bg-black/85"
        aria-label={dict.viewer}
      >
        {current && (
          <figure className="flex flex-col items-center gap-3">
            <Image
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="94vw"
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
            <figcaption className="flex items-center gap-4 font-sans text-xs text-white/80">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="p-2"
                  aria-label={dict.prevImage}
                >
                  <Icon name="arrow" className="rotate-180" />
                </button>
              )}
              <span>{current.caption || current.alt}</span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="p-2"
                  aria-label={dict.nextImage}
                >
                  <Icon name="arrow" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="p-2"
                aria-label={dict.close}
              >
                <Icon name="close" />
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  )
}
