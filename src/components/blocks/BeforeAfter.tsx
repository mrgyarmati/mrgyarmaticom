'use client'

import Image from 'next/image'
import { useState } from 'react'

import { useDictionary } from '@/i18n/client'

type Side = { src: string; alt: string; label: string }

/** Two stacked images; a range input (keyboard and touch friendly) moves the reveal line. */
export function BeforeAfter({
  before,
  after,
  width,
  height,
}: {
  before: Side
  after: Side
  width: number
  height: number
}) {
  const dict = useDictionary().blocks
  const [position, setPosition] = useState(50)

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-line select-none"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={after.src}
        alt={after.alt}
        fill
        sizes="(min-width: 768px) 640px, 100vw"
        className="object-cover"
      />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image
          src={before.src}
          alt={before.alt}
          fill
          sizes="(min-width: 768px) 640px, 100vw"
          className="object-cover"
        />
      </div>

      <span className="absolute top-3 left-3 rounded-full bg-navy/85 px-2.5 py-1 font-sans text-[11px] font-bold text-cream">
        {before.label}
      </span>
      <span className="absolute top-3 right-3 rounded-full bg-navy/85 px-2.5 py-1 font-sans text-[11px] font-bold text-cream">
        {after.label}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.3)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 size-9 -translate-1/2 rounded-full border-2 border-white bg-accent" />
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label={dict.reveal(before.label, after.label)}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}
