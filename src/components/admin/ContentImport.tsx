'use client'

import { Button, useDocumentInfo, useLocale } from '@payloadcms/ui'
import { useState } from 'react'

/**
 * Admin box: paste Markdown or Lexical JSON and click Import. The server converts it and saves
 * it as a draft of this document (in the language being edited, never published), then the page
 * reloads so the editor shows the result.
 */
export function ContentImport() {
  const { id, collectionSlug } = useDocumentInfo()
  const locale = useLocale()
  const [source, setSource] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!id) {
    return (
      <p className="field-description">
        Import Markdown or Lexical JSON: save the document once first, then the import box appears
        here.
      </p>
    )
  }

  const run = async () => {
    if (!source.trim()) return
    if (!window.confirm(`Replace the content (${locale.label as string}) with the imported text?`))
      return
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/${collectionSlug}/${id}/import-content`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, locale: locale.code }),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(body.error || `Import failed (${res.status}).`)
      window.location.reload()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="field-type textarea" style={{ marginBottom: 'var(--spacing-field)' }}>
      <label className="field-label" htmlFor="content-import">
        Import Markdown or Lexical JSON
      </label>
      <textarea
        id="content-import"
        rows={10}
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder={'## Heading\n\nParagraph with **bold** text…'}
        style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: 13, padding: 12 }}
      />
      <p className="field-description">
        Replaces the content above in the current language ({locale.code}) and saves it as a draft.
        Fenced code (```gd) becomes a Code block. Publish afterwards as usual.
      </p>
      {error && (
        <p role="alert" style={{ color: 'var(--theme-error-500)' }}>
          {error}
        </p>
      )}
      <Button buttonStyle="secondary" size="small" disabled={busy || !source.trim()} onClick={run}>
        {busy ? 'Importing…' : 'Import'}
      </Button>
    </div>
  )
}
