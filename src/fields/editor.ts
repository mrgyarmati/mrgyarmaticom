import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  LinkFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { postBlocks } from '@/blocks'

/** Full editor for posts and project pages: prose plus the custom content blocks. */
export const articleEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    // h1 is the page title, so the editor starts at h2.
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    LinkFeature({ enabledCollections: ['posts', 'projects'] }),
    HorizontalRuleFeature(),
    BlocksFeature({ blocks: postBlocks }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

/** Prose only — for short bios and descriptions. */
export const simpleEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['posts', 'projects'] }),
    InlineToolbarFeature(),
  ],
})
