'use client'

import { useDictionary } from '@/i18n/client'

import { Icon } from './Icons'

/**
 * The theme itself is applied before paint by the inline script in the root layout;
 * this button only flips it. Both icons are rendered and CSS picks one, so the
 * server and client markup always match.
 */
export function ThemeToggle() {
  const dict = useDictionary()
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private mode: the choice just won't persist.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-8 place-items-center rounded-md text-secondary transition-colors hover:text-ink"
      aria-label={dict.nav.theme}
    >
      <Icon name="sun" className="hidden dark:block" />
      <Icon name="moon" className="dark:hidden" />
    </button>
  )
}
