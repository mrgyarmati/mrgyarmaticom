import type { ComponentProps, ReactNode } from 'react'

import Link from 'next/link'

import { Icon } from './Icons'

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith('mailto:')

/** Internal links go through next/link; external ones open safely in a new tab. */
export function SmartLink({
  href,
  children,
  ...props
}: { href: string; children: ReactNode } & Omit<ComponentProps<'a'>, 'href'>) {
  if (isExternal(href)) {
    const newTab = !href.startsWith('mailto:')
    return (
      <a
        href={href}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...props}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  )
}

const buttonBase =
  'inline-flex h-[50px] items-center justify-center gap-2.5 rounded-xl px-6 font-sans text-sm font-bold transition-colors disabled:opacity-40 disabled:pointer-events-none'

const buttonKinds = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  ghost: 'border border-line-strong text-ink hover:bg-elevated',
}

export function buttonClass(kind: keyof typeof buttonKinds = 'primary', className?: string) {
  return cx(buttonBase, buttonKinds[kind], className)
}

export function ButtonLink({
  href,
  kind = 'primary',
  className,
  children,
}: {
  href: string
  kind?: keyof typeof buttonKinds
  className?: string
  children: ReactNode
}) {
  return (
    <SmartLink href={href} className={buttonClass(kind, className)}>
      {children}
    </SmartLink>
  )
}

const chipTones = {
  neutral: 'bg-elevated border-line text-secondary',
  red: 'bg-accent-wash border-accent-line text-accent-text',
  green: 'bg-ok-wash border-ok-line text-ok-text',
}

export function Chip({
  children,
  tone = 'neutral',
  href,
  current,
}: {
  children: ReactNode
  tone?: keyof typeof chipTones
  href?: string
  current?: boolean
}) {
  const className = cx(
    'inline-flex h-[34px] items-center gap-1.5 rounded-full border px-[11px] font-sans text-xs font-semibold whitespace-nowrap',
    chipTones[tone],
    href && 'transition-colors hover:border-line-strong hover:text-ink',
  )
  if (href) {
    return (
      <Link href={href} className={className} aria-current={current ? 'page' : undefined}>
        {children}
      </Link>
    )
  }
  return <span className={className}>{children}</span>
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SmartLink href={href} className="arrow-link">
      {children}
      <Icon name="arrow" size={14} />
    </SmartLink>
  )
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string
  title: string
  intro?: string | null
  children?: ReactNode
}) {
  return (
    <header className="wrap pt-14 pb-10 md:pt-20">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="h-display mt-4">{title}</h1>
      {intro && <p className="mt-4 max-w-[620px]">{intro}</p>}
      {children}
    </header>
  )
}
