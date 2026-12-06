import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin, isAdminField } from '@/access'
import { newUnsubscribeToken } from '@/lib/newsletter'

/**
 * Newsletter sign-ups from the site. Rows are only ever created server-side by the
 * subscribe action (Local API), so the public REST/GraphQL APIs expose nothing here.
 * Double opt-in (src/lib/subscription.ts): a sign-up gets a confirmation email, and only
 * confirmed addresses get new-post emails, which go out through Resend (src/lib/newsletter.ts). Unsubscribing keeps the row
 * with `unsubscribedAt` set, so the address is not emailed again (a minimal suppression record).
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    defaultColumns: ['email', 'consentLocale', 'confirmedAt', 'unsubscribedAt'],
  },
  hooks: {
    beforeChange: [
      // Once set, a token never changes: links in emails already sent must keep working.
      ({ data, originalDoc }) => {
        if (!data.unsubscribeToken && !originalDoc?.unsubscribeToken) {
          data.unsubscribeToken = newUnsubscribeToken()
        }
        return data
      },
    ],
  },
  access: {
    read: authenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    // Proof of consent (UK GDPR / PECR): when it was given, in which language, and the exact
    // wording of the unticked box the subscriber ticked. Set by the subscribe action only.
    {
      name: 'consentedAt',
      label: 'Consent given',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'consentLocale', label: 'Consent language', type: 'text', admin: { readOnly: true } },
    { name: 'consentText', label: 'Consent wording', type: 'textarea', admin: { readOnly: true } },
    // Double opt-in: set when the owner clicks the link in the confirmation email. Only
    // confirmed addresses get new-post emails.
    {
      name: 'confirmedAt',
      label: 'Confirmed',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'confirmSentAt',
      label: 'Confirmation email sent',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    // Secret key in the confirmation link; cleared once used. Never shown publicly.
    {
      name: 'confirmToken',
      type: 'text',
      unique: true,
      index: true,
      admin: { hidden: true },
      access: { read: isAdminField },
    },
    {
      name: 'unsubscribedAt',
      label: 'Unsubscribed',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    // Secret per-subscriber key for the unsubscribe links in emails. Never shown publicly.
    {
      name: 'unsubscribeToken',
      type: 'text',
      unique: true,
      index: true,
      admin: { hidden: true },
      access: { read: isAdminField },
    },
  ],
}
