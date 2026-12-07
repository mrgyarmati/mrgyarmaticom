import Image from 'next/image'
import Link from 'next/link'

import { type Locale, localePath, localizeHref } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { siteDefaults } from '@/i18n/site-defaults'
import { legalPath, legalSlugs } from '@/legal'
import { needsConsent } from '@/lib/analytics'
import { getNavigation, getSiteSettings, getTranslatedPaths } from '@/lib/queries'

import { CookieSettingsButton } from './ConsentBanner'
import { Icon } from './Icons'
import { LanguageSwitch } from './LanguageSwitch'
import { NavLinks } from './NavLinks'
import { ThemeToggle } from './ThemeToggle'
import { SmartLink } from './ui'

export const socialLabels: Record<string, string> = {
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

const iconButton =
  'size-8 place-items-center rounded-md text-secondary transition-colors hover:text-ink'

export async function SiteHeader({ locale }: { locale: Locale }) {
  const [settings, nav, translated] = await Promise.all([
    getSiteSettings(locale),
    getNavigation(locale),
    getTranslatedPaths(),
  ])
  const dict = getDictionary(locale)
  const links = nav.header
  const github = settings.socials?.find((s) => s.platform === 'github')?.url

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link
          href={localePath(locale, '/')}
          className="flex items-center gap-3"
          aria-label={`${settings.siteName} — ${dict.nav.home}`}
        >
          <Avatar size={40} />
          <span className="hidden min-[520px]:block">
            <span className="block font-display text-[1.375rem] leading-6 font-bold tracking-wide text-ink uppercase">
              {settings.siteName}
            </span>
            {settings.tagline && (
              <span className="hidden font-sans text-xs leading-4 text-muted sm:block">
                {settings.tagline}
              </span>
            )}
          </span>
        </Link>

        <nav aria-label={dict.nav.main} className="flex items-center gap-3 sm:gap-6">
          {/* Hrefs stay language-neutral here; NavLinks adds the prefix and the active state. */}
          <NavLinks links={links.map(({ label, href }) => ({ label, href }))} />
          <div className="flex items-center gap-0.5">
            <Link
              href={localePath(locale, '/search')}
              className={`grid ${iconButton}`}
              aria-label={dict.nav.search}
            >
              <Icon name="search" />
            </Link>
            <a
              href={localePath(locale, '/rss.xml')}
              className={`hidden sm:grid ${iconButton}`}
              aria-label={dict.nav.rss}
            >
              <Icon name="rss" />
            </a>
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden sm:grid ${iconButton}`}
                aria-label="GitHub"
              >
                <Icon name="github" />
              </a>
            )}
            <ThemeToggle />
            <LanguageSwitch translated={translated} />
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

export async function SiteFooter({ locale }: { locale: Locale }) {
  const [settings, nav] = await Promise.all([getSiteSettings(locale), getNavigation(locale)])
  const dict = getDictionary(locale)
  const links = nav.footer
  const socials = settings.socials ?? []

  return (
    <footer className="mt-auto border-t border-line">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,340px)_1fr_auto_auto_auto_auto] lg:gap-16">
        <div className="max-w-[340px]">
          <div className="flex items-center gap-2.5">
            <Avatar size={32} />
            <span className="font-display text-xl font-bold tracking-wide text-ink uppercase">
              {settings.siteName}
            </span>
          </div>
          <p className="small-copy mt-4">{siteDefaults[locale].footer}</p>
        </div>
        <div className="hidden lg:block" />

        <FooterColumn heading={dict.footer.explore}>
          {links.map(({ label, href }) => (
            <li key={href}>
              <SmartLink href={localizeHref(locale, href)} className={footerLink}>
                {label}
              </SmartLink>
            </li>
          ))}
        </FooterColumn>

        {socials.length > 0 && (
          <FooterColumn heading={dict.footer.elsewhere}>
            {socials.map(({ platform, url }) => (
              <li key={url}>
                <SmartLink href={url} className={footerLink}>
                  {socialLabels[platform] ?? platform}
                </SmartLink>
              </li>
            ))}
          </FooterColumn>
        )}

        <FooterColumn heading={dict.footer.sayHello}>
          {settings.email && (
            <li>
              <a href={`mailto:${settings.email}`} className={footerLink}>
                {settings.email}
              </a>
            </li>
          )}
          <li>
            <a href={localePath(locale, '/rss.xml')} className={footerLink}>
              {dict.footer.rss}
            </a>
          </li>
        </FooterColumn>

        <FooterColumn heading={dict.footer.legal}>
          {legalSlugs.map((slug) => (
            <li key={slug}>
              <SmartLink href={localePath(locale, legalPath(slug))} className={footerLink}>
                {dict.legal.short[slug]}
              </SmartLink>
            </li>
          ))}
          {needsConsent && (
            <li>
              <CookieSettingsButton className={`${footerLink} text-left`} />
            </li>
          )}
        </FooterColumn>
      </div>

      <div className="border-t border-line">
        <div className="wrap meta flex flex-wrap justify-between gap-x-6 gap-y-1 py-5">
          <p>
            © {new Date().getFullYear()} {settings.authorName}
          </p>
          <p className="flex flex-wrap gap-x-6">
            <span>{dict.footer.builtWith}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
