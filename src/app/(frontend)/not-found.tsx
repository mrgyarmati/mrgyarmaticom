import { ButtonLink } from '@/components/ui'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="wrap py-24 md:py-32">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-4">This page fell out of the level</h1>
      <p className="mt-4 max-w-[560px]">
        The link is broken or the page has moved. The blog and the projects shelf are still where
        you left them.
      </p>
      <div className="mt-8 flex flex-wrap gap-3.5">
        <ButtonLink href="/blog">Read the blog</ButtonLink>
        <ButtonLink href="/" kind="ghost">
          Back home
        </ButtonLink>
      </div>
    </div>
  )
}
