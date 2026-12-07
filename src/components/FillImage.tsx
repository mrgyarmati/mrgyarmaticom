'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

/**
 * A `fill` image with a shimmer behind it while it loads, so an empty card reads as "loading",
 * not "missing". The shimmer sits under the image: once the picture arrives it covers it, and
 * the shimmer is removed. (If the load happened before hydration, the opaque picture already
 * covers it.)
 */
export function FillImage(props: Omit<ImageProps, 'fill' | 'onLoad'>) {
  const [loaded, setLoaded] = useState(false)
  return (
    <>
      {!loaded && <span aria-hidden className="media-shimmer absolute inset-0" />}
      <Image {...props} alt={props.alt} fill onLoad={() => setLoaded(true)} />
    </>
  )
}
