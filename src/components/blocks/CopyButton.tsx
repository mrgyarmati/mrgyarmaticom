'use client'

import { useState } from 'react'

import { useDictionary } from '@/i18n/client'

import { Icon } from '../Icons'

export function CopyButton({ text }: { text: string }) {
  const dict = useDictionary().blocks
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked (insecure context or permissions) — leave the button as is.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="grid size-8 place-items-center rounded-md text-code-muted transition-colors hover:text-code-ink"
      aria-label={copied ? dict.copied : dict.copy}
    >
      <Icon name={copied ? 'check' : 'copy'} size={14} />
      <span className="sr-only" aria-live="polite">
        {copied ? dict.copiedLong : ''}
      </span>
    </button>
  )
}
