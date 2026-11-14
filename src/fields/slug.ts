import type { Field } from 'payload'

import { slugify } from '@/lib/slugify'

/** URL slug that fills itself from another field when left empty. */
export const slugField = (source = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: `URL segment. Leave empty to generate it from the ${source}.`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const base = typeof value === 'string' && value.trim() ? value : data?.[source]
        return typeof base === 'string' ? slugify(base) : value
      },
    ],
  },
})
