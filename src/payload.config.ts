import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { Subscribers } from './collections/Subscribers'
import { Categories, Series, Tags } from './collections/Taxonomies'
import { Users } from './collections/Users'
import { simpleEditor } from './fields/editor'
import { Navigation, SiteSettings } from './globals'
import { serverUrl } from './lib/preview'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Media goes to Cloudflare R2 (S3-compatible) once the bucket is configured; local disk otherwise.
const useR2 = Boolean(process.env.S3_BUCKET)

export default buildConfig({
  serverURL: serverUrl,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' — mrgyarmati.com' },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Posts, Projects, Series, Categories, Tags, Media, Users, Subscribers],
  globals: [SiteSettings, Navigation],
  editor: simpleEditor,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: useR2,
      bucket: process.env.S3_BUCKET || '',
      collections: {
        media: {
          // Serve straight from the public R2 domain (e.g. https://media.mrgyarmati.com).
          ...(process.env.S3_PUBLIC_URL
            ? {
                disablePayloadAccessControl: true as const,
                generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) =>
                  [process.env.S3_PUBLIC_URL!.replace(/\/$/, ''), prefix, filename]
                    .filter(Boolean)
                    .join('/'),
              }
            : {}),
        },
      },
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'auto',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
