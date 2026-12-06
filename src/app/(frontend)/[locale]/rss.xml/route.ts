import { localePath, locales, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getPosts, getSiteSettings } from '@/lib/queries'

// One feed per language (/rss.xml and /en/rss.xml), cached as static files;
// the afterChange hooks revalidate them when content changes.
export const dynamic = 'force-static'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

const escape = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const locale = toLocale((await params).locale)
  const [settings, posts] = await Promise.all([
    getSiteSettings(locale),
    getPosts(locale, { limit: 50 }),
  ])
  const url = (path: string) => `${serverUrl}${localePath(locale, path)}`

  const items = posts.docs
    .map((post) => {
      const link = url(`/blog/${post.slug}`)
      const category = populated(post.category)
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escape(post.excerpt)}</description>${
        post.publishedAt
          ? `\n      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>`
          : ''
      }${category ? `\n      <category>${escape(category.name)}</category>` : ''}
    </item>`
    })
    .join('\n')

  const newest = posts.docs[0]?.publishedAt
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(settings.siteName)}</title>
    <link>${url('/')}</link>
    <description>${escape(settings.description ?? '')}</description>
    <language>${getDictionary(locale).rss.language}</language>
    <atom:link href="${url('/rss.xml')}" rel="self" type="application/rss+xml" />${
      newest ? `\n    <lastBuildDate>${new Date(newest).toUTCString()}</lastBuildDate>` : ''
    }
${items}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
