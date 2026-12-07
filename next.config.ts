import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const isDev = process.env.NODE_ENV !== 'production'

/** Origin of a URL from the environment, or null when unset/invalid. */
function origin(value: string | undefined): string | null {
  if (!value) return null
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

// Public R2 domain (e.g. https://media.mrgyarmati.com), when media is served from the bucket.
const mediaOrigin = origin(process.env.S3_PUBLIC_URL)
const mediaHost = mediaOrigin ? new URL(mediaOrigin) : null

// ---- Content Security Policy ------------------------------------------------
// Pages are statically rendered, so nonces are not available (they need a per-request render);
// Next.js's own inline bootstrap scripts therefore require 'unsafe-inline'. The policy still
// pins every *external* script, frame, connection and form target to an explicit allowlist.

const umamiOrigin = origin(process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL)
const plausibleOrigin = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
  ? origin(process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL || 'https://plausible.io/js/script.js')
  : null
const adsenseEnabled = Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT)
const googleEnabled =
  adsenseEnabled || Boolean(process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID)
const turnstile = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  ? 'https://challenges.cloudflare.com'
  : null

const google = googleEnabled
  ? {
      script: [
        'https://*.googletagmanager.com',
        'https://googleads.g.doubleclick.net',
        'https://www.googleadservices.com',
        'https://www.google.com',
      ],
      img: [
        'https://*.google-analytics.com',
        'https://*.googletagmanager.com',
        'https://*.doubleclick.net',
        'https://*.google.com',
        'https://*.google.co.uk',
        'https://www.googleadservices.com',
        'https://pagead2.googlesyndication.com',
      ],
      connect: [
        'https://*.google-analytics.com',
        'https://*.analytics.google.com',
        'https://*.googletagmanager.com',
        'https://*.doubleclick.net',
        'https://*.google.com',
        'https://www.googleadservices.com',
        'https://pagead2.googlesyndication.com',
      ],
      frame: ['https://td.doubleclick.net', 'https://www.googletagmanager.com'],
    }
  : { script: [], img: [], connect: [], frame: [] }

// AdSense pulls its library, the consent message and the ads themselves from these Google hosts.
// (The ad creatives render inside Google's own iframes, which carry their own policy.)
const adsense = adsenseEnabled
  ? {
      script: [
        'https://pagead2.googlesyndication.com',
        'https://*.googlesyndication.com',
        'https://*.doubleclick.net',
        'https://www.googletagservices.com',
        'https://*.adtrafficquality.google',
        'https://fundingchoicesmessages.google.com',
        'https://*.gstatic.com',
      ],
      img: [
        'https://*.googlesyndication.com',
        'https://*.gstatic.com',
        'https://*.adtrafficquality.google',
      ],
      connect: [
        'https://*.googlesyndication.com',
        'https://*.adtrafficquality.google',
        'https://fundingchoicesmessages.google.com',
      ],
      frame: [
        'https://googleads.g.doubleclick.net',
        'https://*.googlesyndication.com',
        'https://www.google.com',
        'https://*.adtrafficquality.google',
        'https://fundingchoicesmessages.google.com',
      ],
      font: ['https://fonts.gstatic.com'],
    }
  : { script: [], img: [], connect: [], frame: [], font: [] }

// Sites that post blocks may embed in an iframe. Keep in step with src/lib/embeds.ts.
const embedFrames = [
  'https://www.youtube-nocookie.com',
  'https://www.shadertoy.com',
  'https://codepen.io',
  'https://itch.io',
  'https://*.itch.zone',
  'https://*.itch.io',
  ...(process.env.EMBED_EXTRA_ORIGINS || '')
    .split(',')
    .map((s) => origin(s.trim()))
    .filter((s): s is string => Boolean(s)),
]

// Ahrefs Web Analytics (script in the [locale] layout's <head>): loads and reports to this origin.
const ahrefs = 'https://analytics.ahrefs.com'

const list = (...parts: (string | null | false | undefined)[]) => parts.filter(Boolean).join(' ')

const csp = [
  `default-src 'self'`,
  `script-src ${list(`'self'`, `'unsafe-inline'`, isDev && `'unsafe-eval'`, umamiOrigin, plausibleOrigin, ahrefs, turnstile, ...google.script, ...adsense.script)}`,
  `style-src 'self' 'unsafe-inline'`,
  `img-src ${list(`'self'`, 'data:', 'blob:', mediaOrigin, ...google.img, ...adsense.img)}`,
  `media-src ${list(`'self'`, mediaOrigin)}`,
  `font-src ${list(`'self'`, ...adsense.font)}`,
  `connect-src ${list(`'self'`, umamiOrigin, plausibleOrigin, ahrefs, ...google.connect, ...adsense.connect)}`,
  `frame-src ${list(...embedFrames, turnstile, ...google.frame, ...adsense.frame)}`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  // 'self' (not 'none') so the admin panel's Live Preview can frame the site.
  `frame-ancestors 'self'`,
  !isDev && 'upgrade-insecure-requests',
]
  .filter(Boolean)
  .join('; ')

const baseHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  // HTTPS only, for two years. Not sent in development (http://localhost).
  ...(isDev
    ? []
    : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Keep resized images for 31 days (default 4 hours). An upload never changes in place: a new
    // file gets a new name, so a long cache is safe, and visitors rarely wait for a fresh resize.
    minimumCacheTTL: 2678400,
    localPatterns: [
      { pathname: '/api/media/file/**' },
      { pathname: '/mrgyarmati-mascot-transparent.png' },
      { pathname: '/avatar.png' },
    ],
    remotePatterns: mediaHost
      ? [
          {
            protocol: mediaHost.protocol.replace(':', '') as 'http' | 'https',
            hostname: mediaHost.hostname,
          },
        ]
      : [],
  },
  async headers() {
    return [
      { source: '/(.*)', headers: baseHeaders },
      // Public site: full policy.
      {
        source: '/((?!admin|api).*)',
        headers: [{ key: 'Content-Security-Policy', value: csp }],
      },
      // Admin panel: Payload manages its own scripts; just forbid framing by other sites.
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: `frame-ancestors 'self'` },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      // Uploaded files opened directly can never run script or load anything.
      {
        source: '/api/media/file/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: `default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; media-src 'self'; sandbox`,
          },
        ],
      },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
