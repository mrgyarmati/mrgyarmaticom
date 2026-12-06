import type { ReactNode } from 'react'

/**
 * A small, safe Markdown subset for reader comments. It builds React elements only (never raw
 * HTML), so nothing a commenter types can become markup or script.
 *
 * Blocks (separated by a blank line): paragraphs (single line breaks kept), ``` code blocks,
 * > quotes, - / * bullet lists and 1. numbered lists.
 * Inline: **bold**, *italic* or _italic_, `code`, [text](https://…) and bare http(s) links.
 * Not supported on purpose: headings, images and raw HTML (spam and layout abuse).
 */
export function CommentText({ source }: { source: string }) {
  return <div className="comment-text">{blocks(source.replace(/\r\n?/g, '\n').trim())}</div>
}

function blocks(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const lines = text.split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    // Fenced code block: everything up to the closing fence (or the end) is literal.
    if (line.trim().startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++])
      i++ // the closing fence
      out.push(
        <pre key={out.length}>
          <code>{code.join('\n')}</code>
        </pre>,
      )
      continue
    }
    const run = (test: (l: string) => boolean) => {
      const taken: string[] = []
      while (i < lines.length && lines[i].trim() && test(lines[i])) taken.push(lines[i++])
      return taken
    }
    if (/^\s*>/.test(line)) {
      const quoted = run((l) => /^\s*>/.test(l)).map((l) => l.replace(/^\s*>\s?/, ''))
      out.push(<blockquote key={out.length}>{blocks(quoted.join('\n'))}</blockquote>)
      continue
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = run((l) => /^\s*[-*]\s+/.test(l))
      out.push(
        <ul key={out.length}>
          {items.map((l, n) => (
            <li key={n}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>
          ))}
        </ul>,
      )
      continue
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = run((l) => /^\s*\d+[.)]\s+/.test(l))
      out.push(
        <ol key={out.length}>
          {items.map((l, n) => (
            <li key={n}>{inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>
          ))}
        </ol>,
      )
      continue
    }
    const paragraph = run((l) => !/^\s*(>|[-*]\s|\d+[.)]\s|```)/.test(l))
    out.push(
      <p key={out.length}>
        {paragraph.flatMap((l, n) => (n === 0 ? inline(l) : [<br key={`br${n}`} />, ...inline(l)]))}
      </p>,
    )
  }
  return out
}

const linkRel = 'nofollow ugc noopener noreferrer'
const token =
  /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g

function inline(text: string): ReactNode[] {
  return text.split(token).map((part, n) => {
    if (!part) return null
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
      return <code key={n}>{part.slice(1, -1)}</code>
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={n}>{inline(part.slice(2, -2))}</strong>
    if (
      part.length > 2 &&
      ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_')))
    )
      return <em key={n}>{inline(part.slice(1, -1))}</em>
    const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part)
    if (link)
      return (
        <a key={n} href={link[2]} rel={linkRel} target="_blank">
          {link[1]}
        </a>
      )
    if (/^https?:\/\//.test(part))
      return (
        <a key={n} href={part} rel={linkRel} target="_blank">
          {part}
        </a>
      )
    return part
  })
}
