import type { Field } from 'payload'

export const seoField: Field = {
  name: 'seo',
  label: 'SEO',
  type: 'group',
  admin: { description: 'Optional overrides. The title, excerpt and cover image are used by default.' },
  fields: [
    { name: 'title', label: 'Meta title', type: 'text', maxLength: 70 },
    { name: 'description', label: 'Meta description', type: 'textarea', maxLength: 170 },
    { name: 'image', label: 'Social image', type: 'upload', relationTo: 'media' },
  ],
}
