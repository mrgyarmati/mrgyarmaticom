import type { MetadataRoute } from 'next'

import { serverUrl } from '@/lib/preview'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/next', '/search', '/en/search'] }],
    sitemap: `${serverUrl}/sitemap.xml`,
    host: serverUrl,
  }
}
