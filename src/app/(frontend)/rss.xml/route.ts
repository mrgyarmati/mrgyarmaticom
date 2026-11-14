import { populated } from '@/lib/content'
import { serverUrl } from '@/lib/preview'
import { getPosts, getSiteSettings } from '@/lib/queries'

// Cached as a static file; the afterChange hooks revalidate it when content changes.
export const dynamic = 'force-static'

const escape = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export async function GET(): Promise<Response> {
  const [settings, posts] = await Promise.all([getSiteSettings(), getPosts({ limit: 50 })])

  const items = posts.docs
    .map((post) => {
      const url = `${serverUrl}/blog/${post.slug}`
      const category = populated(post.category)
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(post.excerpt)}</description>${
        post.publishedAt ? `\n      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : ''
      }${category ? `\n      <category>${escape(category.name)}</category>` : ''}
    </item>`
    })
    .join('\n')

  const newest = posts.docs[0]?.publishedAt
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(settings.siteName)}</title>
    <link>${serverUrl}</link>
    <description>${escape(settings.description ?? '')}</description>
    <language>en-gb</language>
    <atom:link href="${serverUrl}/rss.xml" rel="self" type="application/rss+xml" />${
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
