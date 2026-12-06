import {
  BlocksFeature,
  type FeatureProviderServer,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  LinkFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { postBlocks } from '@/blocks'

/*
 * Start from Payload's recommended `defaultFeatures` (bold, italic, underline, strikethrough,
 * inline code, sub/superscript, lists, checklists, quotes, alignment, indent, images, …).
 * Not `rootFeatures`: the root editor in payload.config.ts is `simpleEditor` itself, and the
 * root editor always gets an empty `rootFeatures`, which left every formatting button missing.
 */
type Features = FeatureProviderServer<any, any, any>[] // eslint-disable-line @typescript-eslint/no-explicit-any

/** Drop the defaults this file configures itself, plus ones the site does not render. */
const without = (features: Features, keys: string[]) =>
  features.filter((feature) => !keys.includes(feature.key))

/** Full editor for posts and project pages: prose plus the custom content blocks. */
export const articleEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    // Relationship embeds are not rendered on the site; internal links cover that need.
    ...without(defaultFeatures, ['heading', 'link', 'relationship', 'toolbarInline']),
    // h1 is the page title, so the editor starts at h2.
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    LinkFeature({ enabledCollections: ['posts', 'projects'] }),
    HorizontalRuleFeature(),
    BlocksFeature({ blocks: postBlocks }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

/** Prose only, for short bios and descriptions: no images, dividers or blocks. */
export const simpleEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...without(defaultFeatures, [
      'heading',
      'link',
      'relationship',
      'upload',
      'horizontalRule',
      'toolbarInline',
    ]),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['posts', 'projects'] }),
    InlineToolbarFeature(),
  ],
})
