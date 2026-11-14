import { describe, expect, it } from 'vitest'

import {
  createHeadingIds,
  getToc,
  parseHighlight,
  parseLineRanges,
  readingTime,
  youtubeId,
} from '@/lib/content'
import { slugify } from '@/lib/slugify'

const text = (t: string) => ({ type: 'text', text: t })
const heading = (tag: string, t: string) => ({ type: 'heading', tag, children: [text(t)] })
const paragraph = (t: string) => ({ type: 'paragraph', children: [text(t)] })
const doc = (...children: unknown[]) => ({ root: { children } })

describe('slugify', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('Wall jumps, coyote time, and 200 ms of forgiveness')).toBe(
      'wall-jumps-coyote-time-and-200-ms-of-forgiveness',
    )
    expect(slugify('  Árvíztűrő — tükörfúrógép!  ')).toBe('arvizturo-tukorfurogep')
  })

  it('keeps C# and C++ distinguishable', () => {
    expect(slugify('C#')).toBe('c-sharp')
    expect(slugify('C++')).toBe('c-plus-plus')
    expect(slugify('C')).toBe('c')
  })
})

describe('table of contents', () => {
  it('lists h2 and h3 with unique ids', () => {
    const toc = getToc(
      doc(heading('h2', 'Setup'), paragraph('x'), heading('h3', 'Details'), heading('h2', 'Setup')),
    )
    expect(toc).toEqual([
      { id: 'setup', text: 'Setup', level: 2 },
      { id: 'details', text: 'Details', level: 3 },
      { id: 'setup-2', text: 'Setup', level: 2 },
    ])
  })

  it('stays in step with the renderer when h4s are present', () => {
    // The renderer assigns an id to every heading, including h4, in document order.
    const nextId = createHeadingIds()
    const rendered = ['Notes', 'Notes', 'Notes'].map(nextId)
    const toc = getToc(doc(heading('h2', 'Notes'), heading('h4', 'Notes'), heading('h2', 'Notes')))
    expect(toc.map((t) => t.id)).toEqual([rendered[0], rendered[2]])
  })

  it('handles empty content', () => {
    expect(getToc(null)).toEqual([])
    expect(getToc(doc())).toEqual([])
  })
})

describe('readingTime', () => {
  it('never reports less than a minute', () => {
    expect(readingTime(null)).toBe(1)
    expect(readingTime(doc(paragraph('short')))).toBe(1)
  })

  it('scales with word count', () => {
    const words = Array.from({ length: 880 }, () => 'word').join(' ')
    expect(readingTime(doc(paragraph(words)))).toBe(4)
  })
})

describe('parseLineRanges', () => {
  it('expands single lines and ranges, ignoring junk', () => {
    expect([...parseLineRanges('3, 7-9, x, ')]).toEqual([3, 7, 8, 9])
    expect(parseLineRanges(undefined).size).toBe(0)
  })
})

describe('parseHighlight', () => {
  it('splits *marked* words', () => {
    expect(parseHighlight('I make *small games* daily')).toEqual([
      { text: 'I make ', highlight: false },
      { text: 'small games', highlight: true },
      { text: ' daily', highlight: false },
    ])
  })
})

describe('youtubeId', () => {
  it('reads the common URL shapes', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?t=3')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('rejects anything else', () => {
    expect(youtubeId('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(youtubeId(null)).toBeNull()
  })
})
