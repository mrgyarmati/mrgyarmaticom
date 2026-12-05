import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin } from '@/access'
import { revalidateOnDelete } from '@/hooks/revalidate'
import { revalidatePath } from 'next/cache'

/**
 * Reader comments, stored on our own database — no third-party widget or account needed.
 * Every comment starts as "pending" and only appears on the site once approved in /admin.
 * Rows are created server-side by the comment form's action; the public API cannot write here.
 */
export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'body', 'post', 'status', 'createdAt'],
    description: 'New comments wait here as "Pending" until you approve them.',
  },
  defaultSort: '-createdAt',
  access: {
    read: ({ req: { user } }) => (user ? true : { status: { equals: 'approved' } }),
    create: isAdmin,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [
      ({ doc, previousDoc, req }) => {
        // Only approval changes affect what visitors see.
        if (req.context?.disableRevalidate) return doc
        if (doc.status === 'approved' || previousDoc?.status === 'approved') {
          try {
            revalidatePath('/', 'layout')
          } catch {
            // Outside a Next.js request.
          }
        }
        return doc
      },
    ],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Spam', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'post',
      type: 'relationship',
      relationTo: 'posts',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    { name: 'name', type: 'text', required: true, maxLength: 60 },
    { name: 'body', label: 'Comment', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'visitor',
      type: 'text',
      index: true,
      // A salted hash of the sender's address (never the address itself), to spot repeat spammers.
      access: { read: ({ req: { user } }) => Boolean(user) },
      admin: { readOnly: true, position: 'sidebar', description: 'Anonymous sender id.' },
    },
  ],
}
