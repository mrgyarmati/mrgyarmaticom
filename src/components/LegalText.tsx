import { Fragment, type ReactNode } from 'react'

import { SmartLink } from './ui'

/**
 * Renders the small Markdown subset the legal pages are written in (see src/legal/content.ts):
 * ## / ### headings, paragraphs (two trailing spaces = line break), "- " lists, | tables |,
 * **bold**, `code`, and bare links and e-mail addresses, which become links.
 */
export function LegalText({ source, className = 'prose' }: { source: string; className?: string }) {
  const blocks = source.trim().split(/\n{2,}/)
  return <div className={className}>{blocks.map((block, i) => renderBlock(block, i))}</div>
}

export function headingId(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function renderBlock(block: string, key: number): ReactNode {
  const lines = block.split('\n')

  const heading = block.match(/^(#{2,3}) (.+)$/)
  if (heading && lines.length === 1) {
    const text = heading[2]
    const Tag = heading[1] === '##' ? 'h2' : 'h3'
    return (
      <Tag key={key} id={headingId(text)}>
        {inline(text)}
      </Tag>
    )
  }

  if (lines.every((line) => line.startsWith('- '))) {
    return (
      <ul key={key}>
        {lines.map((line, i) => (
          <li key={i}>{inline(line.slice(2))}</li>
        ))}
      </ul>
    )
  }

  if (lines.every((line) => line.startsWith('|'))) {
    const cells = (line: string) =>
      line
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim())
    const [head, , ...rows] = lines
    return (
      // Wide tables scroll sideways on small screens; the region makes that scrollable by keyboard.
      <div
        key={key}
        className="table-scroll"
        role="region"
        aria-label={cells(head).join(', ')}
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {cells(head).map((cell, i) => (
                <th key={i} scope="col">
                  {inline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {cells(row).map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {inline(cell)}
                    </th>
                  ) : (
                    <td key={i}>{inline(cell)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <p key={key}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {inline(line.replace(/ {2}$/, ''))}
          {i < lines.length - 1 && (line.endsWith('  ') ? <br /> : ' ')}
        </Fragment>
      ))}
    </p>
  )
}

const token = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s|]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g

function inline(text: string): ReactNode[] {
  return text.split(token).map((part, i) => {
    if (!part) return null
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{inline(part.slice(2, -2))}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    if (/^https?:\/\//.test(part)) {
      // Sentence punctuation after a link is not part of it.
      const [, url, tail] = part.match(/^(.*?)([.,;:)]*)$/) ?? [part, part, '']
      return (
        <Fragment key={i}>
          <SmartLink href={url}>{url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</SmartLink>
          {tail}
        </Fragment>
      )
    }
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`}>
          {part}
        </a>
      )
    }
    return part
  })
}
