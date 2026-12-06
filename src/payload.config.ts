import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { searchPlugin } from '@payloadcms/plugin-search'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Comments } from './collections/Comments'
import { Media } from './collections/Media'
import { NewsletterSends } from './collections/NewsletterSends'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { Subscribers } from './collections/Subscribers'
import { Categories, Series, Tags } from './collections/Taxonomies'
import { Users } from './collections/Users'
import { simpleEditor } from './fields/editor'
import { Navigation, SiteSettings } from './globals'
import { defaultLocale } from './i18n/config'
import { plainText } from './lib/content'
import { serverUrl } from './lib/preview'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isProduction = process.env.NODE_ENV === 'production'

// Refuse to run a production server with a missing or guessable signing secret.
// (`next build` also runs with NODE_ENV=production, so the check is skipped for the build phase.)
const secret = process.env.PAYLOAD_SECRET || ''
if (isProduction && process.env.NEXT_PHASE !== 'phase-production-build' && secret.length < 32) {
  throw new Error('PAYLOAD_SECRET must be set to a random string of at least 32 characters.')
}

// Media goes to Cloudflare R2 (S3-compatible) once the bucket is configured; local disk otherwise.
const useR2 = Boolean(process.env.S3_BUCKET)

// Email (admin password resets) goes through Resend once an API key is set. Without one,
// Payload writes each email to the server log instead of sending it (fine for local development).
const email = process.env.RESEND_API_KEY
  ? resendAdapter({
      apiKey: process.env.RESEND_API_KEY,
      defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'hello@mrgyarmati.com',
      defaultFromName: process.env.EMAIL_FROM_NAME || 'Mr. Gyarmati',
    })
  : undefined

export default buildConfig({
  serverURL: serverUrl,
  // Only the site itself may call the API from a browser or send it authenticated requests.
  cors: [serverUrl],
  csrf: [serverUrl],
  // Content languages. Hungarian is the default; each falls back to the other, so a post
  // written in only one language still shows (in that language) on both versions of the site.
  localization: {
    locales: [
      { code: 'hu', label: 'Magyar', fallbackLocale: 'en' },
      { code: 'en', label: 'English', fallbackLocale: 'hu' },
    ],
    defaultLocale,
    fallback: true,
  },
  // The site uses the Local API and REST only; GraphQL would just be unused attack surface.
  graphQL: { disable: true },
  // Cap how deep relationships can be expanded through the public API.
  maxDepth: 4,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' — Mr. Gyarmati' },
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
  collections: [
    Posts,
    Projects,
    Series,
    Categories,
    Tags,
    Comments,
    Media,
    Users,
    Subscribers,
    NewsletterSends,
  ],
  globals: [SiteSettings, Navigation],
  editor: simpleEditor,
  email,
  secret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  // Scheduled publishing runs as a queued job. The runner endpoint (/api/payload-jobs/run) is
  // called by the hosting cron with `Authorization: Bearer $CRON_SECRET`; nobody else may trigger it.
  jobs: {
    tasks: [],
    access: {
      run: ({ req }) => {
        if (req.user?.role === 'admin') return true
        const expected = process.env.CRON_SECRET
        return Boolean(expected) && req.headers.get('authorization') === `Bearer ${expected}`
      },
    },
  },
  plugins: [
    // Keeps a flat, public `search` collection in step with published posts and projects.
    searchPlugin({
      collections: ['posts', 'projects'],
      defaultPriorities: { posts: 20, projects: 10 },
      searchOverrides: {
        admin: { group: 'Admin' },
        access: {
          read: () => true,
          create: () => false,
          update: () => false,
          delete: ({ req }) => Boolean(req.user),
        },
        fields: ({ defaultFields }) => [
          ...defaultFields,
          { name: 'slug', type: 'text', index: true, admin: { readOnly: true } },
          { name: 'excerpt', type: 'textarea', localized: true, admin: { readOnly: true } },
          {
            name: 'text',
            type: 'textarea',
            localized: true,
            admin: { readOnly: true, hidden: true },
          },
        ],
      },
      beforeSync: ({ originalDoc, searchDoc }) => ({
        ...searchDoc,
        slug: originalDoc.slug,
        excerpt: originalDoc.excerpt ?? originalDoc.blurb ?? '',
        // Body text, capped so one long post cannot bloat the index.
        text: plainText(originalDoc.content ?? originalDoc.description).slice(0, 20000),
      }),
    }),
    s3Storage({
      enabled: useR2,
      // The plugin adds its own columns to `media`. Insert them even when storage is switched off
      // (local development), so the database schema and migrations are identical everywhere.
      alwaysInsertFields: true,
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
        // R2 addresses buckets by path (https://<account>.r2.cloudflarestorage.com/<bucket>).
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
