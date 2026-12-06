import type { Endpoint, Field, SanitizedConfig } from 'payload'

import {
  convertMarkdownToLexical,
  editorConfigFactory,
  type SanitizedServerEditorConfig,
} from '@payloadcms/richtext-lexical'
import { randomUUID } from 'crypto'
import { APIError } from 'payload'

import { codeLanguages } from '@/blocks'
import { toLocale } from '@/i18n/config'

import { articleEditor } from './editor'

/**
 * "Import Markdown or Lexical JSON": an admin box under the rich text field. Its Import button
 * calls the endpoint below, which converts the text and saves it as a draft, so it works with
 * autosave (which has no "Save draft" button) and never publishes anything by itself.
 * A UI field: nothing is stored.
 */
export const contentImportField: Field = {
  type: 'collapsible',
  label: 'Import Markdown or Lexical JSON',
  admin: { initCollapsed: true },
  fields: [
    {
      name: 'contentImport',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/ContentImport#ContentImport' } },
    },
  ],
}

let editorConfig: Promise<SanitizedServerEditorConfig> | undefined
const getEditorConfig = (config: SanitizedConfig) =>
  (editorConfig ??= editorConfigFactory.fromEditor({ config, editor: articleEditor }))

/** Markdown, or Lexical JSON (an editor state `{ root: … }`, as exported by Payload or Lexical). */
export async function toEditorState(source: string, config: SanitizedConfig) {
  const text = source.trim()
  if (text.startsWith('{')) {
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new APIError('Import: this looks like JSON but could not be parsed.', 400)
    }
    const state = parsed as { root?: { type?: string; children?: unknown } }
    if (state?.root?.type !== 'root' || !Array.isArray(state.root.children)) {
      throw new APIError('Import: Lexical JSON must be an editor state: { "root": { … } }.', 400)
    }
    return parsed as Record<string, unknown>
  }
  return markdownToState(text, await getEditorConfig(config))
}

/** Fence names people use, mapped to the Code block's languages. */
const languageAliases: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  py: 'python',
  cs: 'csharp',
  'c#': 'csharp',
  'c++': 'cpp',
  gd: 'gdscript',
  rs: 'rust',
  yml: 'yaml',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  plaintext: 'text',
  txt: 'text',
}
const known = new Set<string>(codeLanguages.map((l) => l.value))
const toLanguage = (fence: string) => {
  const name = fence.trim().toLowerCase()
  const language = languageAliases[name] ?? name
  return known.has(language) ? language : 'text'
}

/**
 * Payload's Markdown converter does not know the site's Code block, so fenced code is cut out
 * first and inserted as Code blocks between the converted Markdown parts.
 */
function markdownToState(markdown: string, editorConfig: SanitizedServerEditorConfig) {
  const children: unknown[] = []
  const convert = (part: string) => {
    if (!part.trim()) return
    const state = convertMarkdownToLexical({ editorConfig, markdown: part }) as unknown as {
      root: { children: unknown[] }
    }
    children.push(...state.root.children)
  }
  const fence = /^```[ \t]*([^\n`]*)\n([\s\S]*?)^```[ \t]*$/gm
  let last = 0
  for (const match of markdown.matchAll(fence)) {
    convert(markdown.slice(last, match.index))
    children.push({
      type: 'block',
      version: 2,
      format: '',
      fields: {
        id: randomUUID().replace(/-/g, '').slice(0, 24),
        blockName: '',
        blockType: 'code',
        language: toLanguage(match[1]),
        code: match[2].replace(/\n$/, ''),
      },
    })
    last = match.index + match[0].length
  }
  convert(markdown.slice(last))
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  } as Record<string, unknown>
}

/**
 * POST /api/<collection>/:id/import-content  { source, locale }
 * Converts the text and saves it into `target` as a draft (never publishes). Editors only.
 */
export const importContentEndpoint = (
  collection: 'posts' | 'projects',
  target: 'content' | 'description',
): Endpoint => ({
  path: '/:id/import-content',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Not signed in.' }, { status: 401 })
    const body = (await req.json?.().catch(() => null)) as {
      source?: unknown
      locale?: unknown
    } | null
    const source = typeof body?.source === 'string' ? body.source : ''
    if (!source.trim()) return Response.json({ error: 'Nothing to import.' }, { status: 400 })
    if (source.length > 500_000) {
      return Response.json({ error: 'The text is too long to import.' }, { status: 413 })
    }
    const locale = toLocale(body?.locale)
    try {
      const state = await toEditorState(source, req.payload.config)
      await req.payload.update({
        collection,
        id: String(req.routeParams?.id),
        locale,
        draft: true,
        data: { [target]: state },
        // Runs with the editor's own permissions.
        req,
        overrideAccess: false,
      })
      return Response.json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Import failed.'
      return Response.json({ error: message }, { status: error instanceof APIError ? 400 : 500 })
    }
  },
})
