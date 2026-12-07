import { toLocale } from '@/i18n/config'
import { populated } from '@/lib/content'
import { getPostBySlug, getSiteSettings } from '@/lib/queries'
import { socialImage } from '@/lib/seo'
import { cardSize, loadPicture, socialCard } from '@/lib/social-card'

export const alt = 'Post preview'
export const size = cardSize
export const contentType = 'image/png'

/** The post's social card: category, title and wordmark over the cover art (src/lib/social-card). */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  const locale = toLocale(raw)
  const [post, settings] = await Promise.all([getPostBySlug(locale, slug), getSiteSettings(locale)])

  return socialCard({
    eyebrow: populated(post?.category)?.name ?? 'Blog',
    title: post?.title ?? settings.siteName,
    wordmark: settings.siteName,
    picture: await loadPicture(socialImage(post?.seo?.image) ?? socialImage(post?.coverImage)),
  })
}
