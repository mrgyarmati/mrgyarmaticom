import type { Field } from 'payload'

import { slugify } from '@/lib/slugify'

/** URL slug that fills itself from another field when left empty. */
export const slugField = (source = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  localized: true,
  index: true,
  admin: {
    position: 'sidebar',
    components: fallbackCell,
    description: `URL segment, per language. Leave empty to generate it from the ${source} on save.`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data, req }) => {
        const own = typeof value === 'string' && value.trim() ? value : null
        // Autosave runs while the title is still being typed: an empty slug would freeze a
        // half-typed title. It is filled on the next manual save or publish instead.
        if (!own && req?.query?.autosave) return value
        const base = own ?? data?.[source]
        return typeof base === 'string' ? slugify(base) : value
      },
    ],
  },
})

/** Admin list cell that shows the other language's value when this language's is empty. */
export const fallbackCell = { Cell: '@/components/admin/FallbackCell#FallbackCell' }
