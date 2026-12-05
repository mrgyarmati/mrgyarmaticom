import type { BundledLanguage } from 'shiki'

import { codeToHtml } from 'shiki'

import type { CodeBlock as CodeBlockData } from '@/payload-types'

import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { parseLineRanges } from '@/lib/content'

import { CopyButton } from './CopyButton'

export async function CodeBlock({
  code,
  language,
  filename,
  highlightLines,
  locale,
}: CodeBlockData & { locale: Locale }) {
  const dict = getDictionary(locale).blocks
  const highlighted = parseLineRanges(highlightLines)
  let html: string

  try {
    html = await codeToHtml(code, {
      lang: (language ?? 'text') as BundledLanguage,
      theme: 'github-dark-default',
      transformers: [
        {
          line(node, line) {
            if (highlighted.has(line)) this.addClassToHast(node, 'highlighted')
          },
        },
      ],
    })
  } catch {
    // Unknown grammar: fall back to unhighlighted text rather than failing the page.
    html = await codeToHtml(code, { lang: 'text', theme: 'github-dark-default' })
  }

  return (
    <figure className="overflow-hidden rounded-xl border border-code-line bg-code-bg text-code-ink">
      <figcaption className="flex h-[42px] items-center justify-between border-b border-code-line pr-2 pl-4">
        <span className="font-mono text-xs text-code-muted">{filename || language}</span>
        <CopyButton text={code} />
      </figcaption>
      {/* Shiki escapes the source; the markup is generated on the server from CMS content. */}
      <div
        className="code-scroll"
        tabIndex={0}
        role="region"
        aria-label={filename ? dict.codeFile(filename) : dict.code}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  )
}
