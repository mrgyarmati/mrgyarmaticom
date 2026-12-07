import type { CollectionConfig } from 'payload'

import path from 'path'
import { fileURLToPath } from 'url'

import { anyone, authenticated } from '@/access'
import { revalidateAlways, revalidateOnDelete } from '@/hooks/revalidate'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAlways],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alt text',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Describe the image for people who cannot see it.' },
    },
    { name: 'caption', type: 'text', localized: true },
  ],
  upload: {
    // Local disk in development; replaced by Cloudflare R2 when S3_BUCKET is set (see payload.config.ts).
    staticDir: path.resolve(dirname, '../../media'),
    // Explicit raster types only: SVG can carry script, so it is deliberately not accepted.
    mimeTypes: [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/avif',
      'image/gif',
      'video/mp4',
      'video/webm',
      'application/pdf',
    ],
    focalPoint: true,
    adminThumbnail: 'thumbnail',
    // Files are served through /api/media/file/… (no public R2 domain: the DNS is not on
    // Cloudflare). Without this, every resize by next/image went back through the server, the
    // database and R2 (about 1 s). Vercel's CDN keeps a file for 31 days, browsers for a day.
    // A changed image gets a new file name, so a long cache is safe.
    modifyResponseHeaders: ({ headers }) => {
      headers.set(
        'Cache-Control',
        'public, max-age=86400, s-maxage=2678400, stale-while-revalidate=86400',
      )
      return headers
    },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 480,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        formatOptions: { format: 'jpeg', options: { quality: 85 } },
      },
    ],
  },
}
