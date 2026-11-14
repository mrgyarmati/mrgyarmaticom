import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin } from '@/access'

/**
 * Newsletter sign-ups from the site. Rows are only ever created server-side by the
 * subscribe action (Local API), so the public REST/GraphQL APIs expose nothing here.
 * Swap this for Buttondown/Resend when the newsletter actually starts sending.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    defaultColumns: ['email', 'createdAt'],
  },
  access: {
    read: authenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [{ name: 'email', type: 'email', required: true, unique: true, index: true }],
}
