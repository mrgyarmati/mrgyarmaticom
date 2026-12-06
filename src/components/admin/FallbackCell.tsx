import type { CollectionSlug, DefaultServerCellComponentProps, TextFieldClient } from 'payload'

import { DefaultCell } from '@payloadcms/ui'

import { locales } from '@/i18n/config'

/**
 * List-view cell for a per-language text column (name, title, slug). The admin list never falls
 * back to the other language, so an untranslated row would read "<No Name>". When the value is
 * empty in the language being viewed, this shows the other language's value, greyed out and
 * tagged with its language code, e.g. "Játékfejlesztés (HU)".
 */
export async function FallbackCell(props: DefaultServerCellComponentProps) {
  const { cellData, collectionSlug, field, link, linkURL, rowData, payload } = props
  const name = 'name' in field ? field.name : ''
  // The client cell gets a plain, serialisable field description.
  const clientField = { name, type: 'text' } as TextFieldClient
  const cell = { collectionSlug, field: clientField, link, linkURL, rowData }

  if ((typeof cellData === 'string' && cellData.trim()) || !name || rowData?.id == null) {
    return <DefaultCell {...cell} cellData={cellData} />
  }

  const doc = await payload
    .findByID({
      collection: collectionSlug as CollectionSlug,
      id: rowData.id,
      locale: 'all',
      depth: 0,
      draft: true,
      select: { [name]: true },
    })
    .catch(() => null)
  const values = ((doc as Record<string, unknown> | null)?.[name] ?? {}) as Record<
    string,
    string | null | undefined
  >
  const other = locales.find((l) => typeof values[l] === 'string' && values[l]!.trim())
  if (!other) return <DefaultCell {...cell} cellData={cellData} />

  return (
    <span style={{ opacity: 0.55 }} title={`Not translated yet: the ${other.toUpperCase()} value`}>
      <DefaultCell {...cell} cellData={`${values[other]} (${other.toUpperCase()})`} />
    </span>
  )
}
