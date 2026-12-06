import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CommentText } from '@/components/CommentText'

const html = (source: string) =>
  renderToStaticMarkup(createElement(CommentText, { source })).replace(
    /^<div class="comment-text">|<\/div>$/g,
    '',
  )

describe('comment Markdown', () => {
  it('formats inline text', () => {
    expect(html('**bold**, *italic*, _also_ and `x < y`')).toBe(
      '<p><strong>bold</strong>, <em>italic</em>, <em>also</em> and <code>x &lt; y</code></p>',
    )
  })

  it('keeps line breaks and splits paragraphs on blank lines', () => {
    expect(html('one\ntwo\n\nthree')).toBe('<p>one<br/>two</p><p>three</p>')
  })

  it('renders lists, quotes and code blocks', () => {
    expect(html('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>')
    expect(html('1. a\n2. b')).toBe('<ol><li>a</li><li>b</li></ol>')
    expect(html('> quoted')).toBe('<blockquote><p>quoted</p></blockquote>')
    expect(html('```\nif (a) **b**\n```')).toBe('<pre><code>if (a) **b**</code></pre>')
  })

  it('links only http(s), marked as user content', () => {
    expect(html('[site](https://example.com) and https://example.com/a.')).toBe(
      '<p><a href="https://example.com" rel="nofollow ugc noopener noreferrer" target="_blank">site</a> and <a href="https://example.com/a" rel="nofollow ugc noopener noreferrer" target="_blank">https://example.com/a</a>.</p>',
    )
    expect(html('[x](javascript:alert(1))')).not.toContain('<a')
  })

  it('never outputs markup the commenter typed', () => {
    const out = html('<script>alert(1)</script> <img src=x onerror=alert(1)> # not a heading')
    expect(out).not.toMatch(/<script|<img|<h1/)
    expect(out).toContain('&lt;script&gt;')
  })
})
