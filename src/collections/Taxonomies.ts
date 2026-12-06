import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { fallbackCell, slugField } from '@/fields/slug'
import { revalidateAlways, revalidateOnDelete } from '@/hooks/revalidate'

const access = {
  read: anyone,
  create: authenticated,
  update: authenticated,
  delete: authenticated,
}

const hooks = {
  afterChange: [revalidateAlways],
  afterDelete: [revalidateOnDelete],
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'slug'] },
  access,
  hooks,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      admin: { components: fallbackCell },
    },
    slugField('name'),
    { name: 'description', type: 'textarea', localized: true },
  ],
}

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'slug'] },
  access,
  hooks,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      admin: { components: fallbackCell },
    },
    slugField('name'),
  ],
}

export const Series: CollectionConfig = {
  slug: 'series',
  labels: { singular: 'Series', plural: 'Series' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'slug'] },
  access,
  hooks,
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      admin: { components: fallbackCell },
    },
    slugField('title'),
    { name: 'description', type: 'textarea', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    {
      name: 'plannedParts',
      type: 'number',
      min: 1,
      admin: {
        description:
          'Total parts planned, shown as "Part 3 of 8". Leave empty to count published parts.',
      },
    },
    {
      name: 'posts',
      type: 'join',
      collection: 'posts',
      on: 'series',
      defaultSort: 'seriesPart',
      admin: { defaultColumns: ['title', 'seriesPart', '_status'] },
    },
  ],
}
