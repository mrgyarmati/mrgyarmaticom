import Image from 'next/image'
import Link from 'next/link'

import { getNavigation, getSiteSettings } from '@/lib/queries'

import { needsConsent } from '@/lib/analytics'

import { CookieSettingsButton } from './ConsentBanner'
import { Icon } from './Icons'
import { NavLinks } from './NavLinks'
import { ThemeToggle } from './ThemeToggle'
import { SmartLink } from './ui'

const fallbackLinks = [
  { label: 'Blog', href: '/blog' },
  { label: 'Projects', href: '/projects' },
  { label: 'About', href: '/about' },
]

const socialLabels: Record<string, string> = {
  github: 'GitHub',
  itch: 'itch.io',
  youtube: 'YouTube',
  discord: 'Discord',
  bluesky: 'Bluesky',
  x: 'X',
  mastodon: 'Mastodon',
  steam: 'Steam',
  linkedin: 'LinkedIn',
}

function Avatar({ size }: { size: number }) {
  return (
    <Image
      src="/avatar.png"
      alt=""
      width={size}
      height={size}
      className="rounded-full bg-white"
      style={{ width: size, height: size }}
    />
  )
}

export async function SiteHeader() {
  const [settings, nav] = await Promise.all([getSiteSettings(), getNavigation()])
  const links = nav.header?.length ? nav.header : fallbackLinks
  const github = settings.socials?.find((s) => s.platform === 'github')?.url

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" aria-label={`${settings.siteName} — home`}>
          <Avatar size={40} />
          <span className="hidden min-[480px]:block">
            <span className="block font-mono text-[15px] leading-6 font-bold text-ink">
              {settings.siteName}
            </span>
            {settings.tagline && (
              <span className="hidden font-mono text-[11px] leading-4 text-muted sm:block">
                {settings.tagline}
              </span>
            )}
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-3 sm:gap-6">
          <NavLinks links={links.map(({ label, href }) => ({ label, href }))} />
          <div className="flex items-center gap-0.5">
            <Link
              href="/search"
              className="grid size-8 place-items-center rounded-md text-secondary transition-colors hover:text-ink"
              aria-label="Search"
            >
              <Icon name="search" />
            </Link>
            <a
              href="/rss.xml"
              className="hidden size-8 place-items-center rounded-md text-secondary transition-colors hover:text-ink sm:grid"
              aria-label="RSS feed"
            >
              <Icon name="rss" />
            </a>
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden size-8 place-items-center rounded-md text-secondary transition-colors hover:text-ink sm:grid"
                aria-label="GitHub"
              >
                <Icon name="github" />
              </a>
            )}
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  )
}

function FooterColumn({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="label-caps">{heading}</h2>
      <ul className="mt-3 space-y-3 font-sans text-[15px] text-secondary">{children}</ul>
    </div>
  )
}

const footerLink = 'transition-colors hover:text-ink'

export async function SiteFooter() {
  const [settings, nav] = await Promise.all([getSiteSettings(), getNavigation()])
  const links = nav.footer?.length ? nav.footer : fallbackLinks
  const socials = settings.socials ?? []

  return (
    <footer className="mt-auto border-t border-line">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,340px)_1fr_auto_auto_auto] lg:gap-16">
        <div className="max-w-[340px]">
          <div className="flex items-center gap-2.5">
            <Avatar size={32} />
            <span className="font-mono text-[15px] font-bold text-ink">{settings.siteName}</span>
          </div>
          {settings.description && <p className="small-copy mt-4">{settings.description}</p>}
        </div>
        <div className="hidden lg:block" />

        <FooterColumn heading="Explore">
          {links.map(({ label, href }) => (
            <li key={href}>
              <SmartLink href={href} className={footerLink}>
                {label}
              </SmartLink>
            </li>
          ))}
        </FooterColumn>

        {socials.length > 0 && (
          <FooterColumn heading="Elsewhere">
            {socials.map(({ platform, url }) => (
              <li key={url}>
                <SmartLink href={url} className={footerLink}>
                  {socialLabels[platform] ?? platform}
                </SmartLink>
              </li>
            ))}
          </FooterColumn>
        )}

        <FooterColumn heading="Say hello">
          {settings.email && (
            <li>
              <a href={`mailto:${settings.email}`} className={footerLink}>
                {settings.email}
              </a>
            </li>
          )}
          <li>
            <a href="/rss.xml" className={footerLink}>
              RSS feed
            </a>
          </li>
        </FooterColumn>
      </div>

      <div className="border-t border-line">
        <div className="wrap meta flex flex-wrap justify-between gap-x-6 gap-y-1 py-5">
          <p>
            © {new Date().getFullYear()} {settings.authorName}
          </p>
          <p className="flex flex-wrap gap-x-6">
            {needsConsent && <CookieSettingsButton className="underline hover:text-ink" />}
            <span>Built with Next.js and Payload CMS</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
