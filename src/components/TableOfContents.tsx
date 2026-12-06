'use client'

import { useEffect, useState } from 'react'

type Item = { id: string; text: string; level: 2 | 3 }

/** Below the sticky header, so a section counts as "current" once its heading reaches here. */
const OFFSET = 120

/**
 * "On this page": highlights the section being read. The current section is the last heading
 * that has scrolled past the top of the viewport (or the last one, at the very bottom).
 */
export function TableOfContents({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (headings.length === 0) return

    let frame = 0
    const update = () => {
      frame = 0
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      let current: string | null = null
      if (atBottom) {
        current = headings[headings.length - 1].id
      } else {
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top - OFFSET <= 0) current = heading.id
          else break
        }
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items])

  return (
    <nav aria-label={label} className="lg:sticky lg:top-24 lg:w-[220px]">
      <h2 className="label-caps">{label}</h2>
      <ol className="mt-3.5 space-y-2.5 border-l border-line font-sans text-sm leading-6">
        {items.map((item) => {
          const current = item.id === active
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current ? 'location' : undefined}
                className={`-ml-px block border-l-2 transition-colors ${
                  item.level === 3 ? 'pl-7' : 'pl-3'
                } ${
                  current
                    ? 'border-accent font-semibold text-ink'
                    : 'border-transparent text-secondary hover:text-ink'
                }`}
              >
                {item.text}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
