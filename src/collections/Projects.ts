import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { articleEditor } from '@/fields/editor'
import { seoField } from '@/fields/seo'
import { slugField } from '@/fields/slug'
import { contentImportField, importContentEndpoint } from '@/fields/contentImport'
import { revalidateOnDelete, revalidatePublished } from '@/hooks/revalidate'
import { localePath, toLocale } from '@/i18n/config'
import { previewUrl } from '@/lib/preview'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'stage', 'engine', '_status'],
    livePreview: {
      url: ({ data, locale }) =>
        previewUrl(localePath(toLocale(locale?.code), `/projects/${data?.slug}`)),
    },
    preview: (data, { locale }) =>
      previewUrl(localePath(toLocale(locale), `/projects/${data?.slug}`)),
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: 'order',
  versions: { maxPerDoc: 20, drafts: { autosave: { interval: 800 } } },
  endpoints: [importContentEndpoint('projects', 'description')],
  hooks: {
    afterChange: [revalidatePublished],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              name: 'blurb',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 300,
              admin: { description: 'Short pitch shown on cards and as the meta description.' },
            },
            { name: 'cover', type: 'upload', relationTo: 'media' },
            { name: 'description', type: 'richText', editor: articleEditor, localized: true },
            contentImportField,
          ],
        },
        {
          label: 'Media',
          fields: [
            {
              name: 'trailerUrl',
              label: 'Trailer (YouTube URL)',
              type: 'text',
            },
            { name: 'screenshots', type: 'upload', relationTo: 'media', hasMany: true },
          ],
        },
        {
          label: 'Links & facts',
          fields: [
            {
              name: 'links',
              type: 'array',
              labels: { singular: 'Link', plural: 'Links' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'kind',
                      type: 'select',
                      required: true,
                      defaultValue: 'steam',
                      options: [
                        { label: 'Steam', value: 'steam' },
                        { label: 'itch.io', value: 'itch' },
                        { label: 'Source code', value: 'github' },
                        { label: 'Website', value: 'website' },
                      ],
                      admin: { width: '25%' },
                    },
                    { name: 'label', type: 'text', required: true, admin: { width: '25%' } },
                    {
                      name: 'url',
                      label: 'URL',
                      type: 'text',
                      required: true,
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'facts',
              type: 'array',
              localized: true,
              maxRows: 4,
              labels: { singular: 'Fact', plural: 'Facts' },
              admin: {
                description:
                  'Headline numbers for the featured card, e.g. "Q1 2027" / "Demo target".',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Devlogs',
          fields: [
            {
              name: 'posts',
              type: 'join',
              collection: 'posts',
              on: 'project',
              defaultSort: '-publishedAt',
              admin: { defaultColumns: ['title', '_status', 'publishedAt'] },
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
    slugField('title'),
    {
      name: 'stage',
      type: 'select',
      required: true,
      defaultValue: 'in-development',
      options: [
        { label: 'In development', value: 'in-development' },
        { label: 'Released', value: 'released' },
        { label: 'Prototype', value: 'prototype' },
        { label: 'On hold', value: 'on-hold' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'engine', type: 'text', admin: { position: 'sidebar', placeholder: 'Godot 4' } },
    {
      name: 'platforms',
      type: 'select',
      hasMany: true,
      options: ['PC', 'Mac', 'Linux', 'Web', 'Switch', 'PlayStation', 'Xbox', 'iOS', 'Android'],
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar', description: 'Lower numbers appear first on /projects.' },
    },
  ],
}
