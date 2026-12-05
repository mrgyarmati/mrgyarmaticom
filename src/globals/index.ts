import type { Field, GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { simpleEditor } from '@/fields/editor'
import { revalidateGlobal } from '@/hooks/revalidate'

const linkFields: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', required: true },
      {
        name: 'href',
        label: 'Link',
        type: 'text',
        required: true,
        admin: { placeholder: '/blog or https://…' },
      },
    ],
  },
]

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Site' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'mrgyarmati.com' },
            { name: 'tagline', type: 'text', defaultValue: 'games, built in public' },
            {
              name: 'description',
              type: 'textarea',
              defaultValue:
                'Devlogs, tutorials and postmortems from a one-person game studio in London.',
              admin: { description: 'Default meta description and footer blurb.' },
            },
            { name: 'authorName', type: 'text', required: true, defaultValue: 'Peter Gyarmati' },
            { name: 'email', label: 'Contact email', type: 'email' },
            {
              name: 'defaultOgImage',
              label: 'Default social image',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'socials',
              label: 'Social links',
              type: 'array',
              labels: { singular: 'Link', plural: 'Links' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'GitHub', value: 'github' },
                        { label: 'itch.io', value: 'itch' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'Discord', value: 'discord' },
                        { label: 'Bluesky', value: 'bluesky' },
                        { label: 'X', value: 'x' },
                        { label: 'Mastodon', value: 'mastodon' },
                        { label: 'Steam', value: 'steam' },
                        { label: 'LinkedIn', value: 'linkedin' },
                      ],
                    },
                    { name: 'url', label: 'URL', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Home page',
          name: 'home',
          fields: [
            {
              name: 'eyebrow',
              type: 'text',
              defaultValue: 'Devlogs / Tutorials / Postmortems',
            },
            {
              name: 'title',
              type: 'text',
              defaultValue: 'I make *small games* and write down how they get made.',
              admin: { description: 'Wrap words in *asterisks* to highlight them.' },
            },
            {
              name: 'intro',
              type: 'textarea',
              defaultValue:
                "I'm Peter Gyarmati, a one-person game studio. This is where I build games in public, with the code included.",
            },
            {
              name: 'portraitCaption',
              type: 'text',
              defaultValue: 'the developer, pictured mid-debug',
            },
            {
              name: 'featuredProject',
              type: 'relationship',
              relationTo: 'projects',
              admin: { description: 'Shown as the large card on the home page.' },
            },
          ],
        },
        {
          label: 'Ads',
          name: 'ads',
          description:
            'AdSense ad units. These only do anything once NEXT_PUBLIC_ADSENSE_CLIENT is set in the hosting environment. Paste the ad unit ID (digits) from AdSense; leave a position empty for no ad there. An unfilled ad takes up no space.',
          fields: [
            { name: 'enabled', label: 'Show ads', type: 'checkbox', defaultValue: false },
            ...(
              [
                ['home', 'Home page — below the latest posts'],
                ['blog', 'Blog index — below the post list'],
                ['postTop', 'Post — above the article'],
                ['postBottom', 'Post — below the article'],
                ['inArticle', 'Default unit for "Ad" blocks placed inside posts'],
              ] as const
            ).map(
              ([name, label]): Field => ({
                name,
                label,
                type: 'text',
                admin: {
                  placeholder: '1234567890',
                  condition: (_, sibling) => Boolean(sibling?.enabled),
                },
                validate: (value: unknown) =>
                  !value || (typeof value === 'string' && /^[0-9]{6,20}$/.test(value))
                    ? true
                    : 'An ad unit ID is digits only, e.g. 1234567890.',
              }),
            ),
          ],
        },
        {
          label: 'About page',
          name: 'about',
          fields: [
            { name: 'heading', type: 'text', defaultValue: 'One person, a few small games' },
            { name: 'bio', type: 'richText', editor: simpleEditor },
            {
              name: 'skills',
              type: 'array',
              labels: { singular: 'Skill group', plural: 'Skill groups' },
              fields: [
                { name: 'group', type: 'text', required: true, admin: { placeholder: 'Engines' } },
                {
                  name: 'items',
                  type: 'text',
                  hasMany: true,
                  required: true,
                },
              ],
            },
            {
              name: 'cv',
              label: 'CV (PDF)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { equals: 'application/pdf' } },
            },
          ],
        },
      ],
    },
  ],
}

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  admin: { group: 'Site' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'header',
      type: 'array',
      maxRows: 6,
      labels: { singular: 'Link', plural: 'Header links' },
      fields: linkFields,
      defaultValue: [
        { label: 'Blog', href: '/blog' },
        { label: 'Projects', href: '/projects' },
        { label: 'About', href: '/about' },
      ],
    },
    {
      name: 'footer',
      type: 'array',
      maxRows: 8,
      labels: { singular: 'Link', plural: 'Footer links' },
      fields: linkFields,
      defaultValue: [
        { label: 'Blog', href: '/blog' },
        { label: 'Projects', href: '/projects' },
        { label: 'About', href: '/about' },
      ],
    },
  ],
}
