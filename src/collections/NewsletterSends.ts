import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin } from '@/access'

/**
 * One row per post that has been emailed to subscribers. The unique `post` column is the
 * guarantee that a post is never emailed twice: the publish hook claims it here first.
 * Delete a row (admin only) to allow a post to be sent again.
 */
export const NewsletterSends: CollectionConfig = {
  slug: 'newsletter-sends',
  labels: { singular: 'Newsletter send', plural: 'Newsletter sends' },
  admin: {
    group: 'Admin',
    useAsTitle: 'status',
    defaultColumns: ['post', 'status', 'recipients', 'failed', 'createdAt'],
  },
  access: {
    read: authenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    // Not required: deleting a post keeps its send record (with the post link cleared).
    { name: 'post', type: 'relationship', relationTo: 'posts', unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'sending',
      options: [
        { label: 'Sending', value: 'sending' },
        { label: 'Sent', value: 'sent' },
        { label: 'Partly failed', value: 'partial' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    { name: 'recipients', type: 'number' },
    { name: 'failed', type: 'number' },
    { name: 'error', type: 'textarea' },
  ],
}
