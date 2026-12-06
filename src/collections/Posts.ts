import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedOrPublished } from '@/access'
import { articleEditor } from '@/fields/editor'
import { seoField } from '@/fields/seo'
import { fallbackCell, slugField } from '@/fields/slug'
import { contentImportField, importContentEndpoint } from '@/fields/contentImport'
import { emailSubscribersOnPublish } from '@/hooks/newsletter'
import { revalidateOnDelete, revalidatePublished } from '@/hooks/revalidate'
import { localePath, toLocale } from '@/i18n/config'
import { previewUrl } from '@/lib/preview'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', '_status', 'publishedAt'],
    livePreview: {
      url: ({ data, locale }) =>
        previewUrl(localePath(toLocale(locale?.code), `/blog/${data?.slug}`)),
    },
    preview: (data, { locale }) => previewUrl(localePath(toLocale(locale), `/blog/${data?.slug}`)),
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-publishedAt',
  versions: {
    maxPerDoc: 30,
    drafts: {
      autosave: { interval: 800 },
      schedulePublish: true,
    },
  },
  endpoints: [importContentEndpoint('posts', 'content')],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        // Stamp the publish date the first time a post goes live.
        if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) {
          data.publishedAt = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [revalidatePublished, emailSubscribersOnPublish],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      admin: { components: fallbackCell },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 300,
              admin: {
                description:
                  'One or two sentences. Shown on cards, in RSS and as the meta description.',
              },
            },
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
            {
              name: 'content',
              type: 'richText',
              editor: articleEditor,
              required: true,
              localized: true,
            },
            contentImportField,
          ],
        },
        {
          label: 'Organisation',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'series',
                  type: 'relationship',
                  relationTo: 'series',
                  admin: { width: '50%' },
                },
                {
                  name: 'seriesPart',
                  label: 'Part number',
                  type: 'number',
                  min: 1,
                  admin: { width: '50%', condition: (data) => Boolean(data?.series) },
                },
              ],
            },
            {
              name: 'project',
              label: 'Related project',
              type: 'relationship',
              relationTo: 'projects',
              admin: { description: 'The post is listed on this project page.' },
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
    slugField('title'),
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }) => user?.id,
      admin: { position: 'sidebar' },
    },
    {
      name: 'allowComments',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Show the comment form and approved comments.' },
    },
    {
      name: 'emailSubscribers',
      label: 'Email subscribers when published',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Sends one email, in each subscriber’s language, the first time this post is published. Never sent twice; see Admin → Newsletter sends.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Display date. Set automatically on first publish.',
      },
    },
  ],
}
