import type { Block } from 'payload'

import { embedHelp, isAllowedEmbed } from '@/lib/embeds'

export const codeLanguages = [
  { label: 'Plain text', value: 'text' },
  { label: 'GDScript', value: 'gdscript' },
  { label: 'C#', value: 'csharp' },
  { label: 'C++', value: 'cpp' },
  { label: 'C', value: 'c' },
  { label: 'HLSL', value: 'hlsl' },
  { label: 'GLSL', value: 'glsl' },
  { label: 'WGSL', value: 'wgsl' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JavaScript', value: 'javascript' },
  { label: 'Python', value: 'python' },
  { label: 'Rust', value: 'rust' },
  { label: 'Lua', value: 'lua' },
  { label: 'JSON', value: 'json' },
  { label: 'YAML', value: 'yaml' },
  { label: 'Shell', value: 'bash' },
] as const

export const CodeBlock: Block = {
  slug: 'code',
  interfaceName: 'CodeBlock',
  labels: { singular: 'Code', plural: 'Code blocks' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'language',
          type: 'select',
          defaultValue: 'gdscript',
          required: true,
          options: [...codeLanguages],
          admin: { width: '33%' },
        },
        { name: 'filename', type: 'text', admin: { width: '33%', placeholder: 'player.gd' } },
        {
          name: 'highlightLines',
          type: 'text',
          admin: { width: '33%', placeholder: '3, 7-9', description: 'Lines to emphasise.' },
        },
      ],
    },
    { name: 'code', type: 'code', required: true, admin: { language: 'plaintext' } },
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Media gallery', plural: 'Media galleries' },
  fields: [
    {
      name: 'images',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Image', plural: 'Images' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        {
          name: 'caption',
          type: 'text',
          admin: { description: "Overrides the media item's own caption." },
        },
      ],
    },
  ],
}

export const VideoBlock: Block = {
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    {
      name: 'source',
      type: 'radio',
      defaultValue: 'youtube',
      required: true,
      options: [
        { label: 'YouTube', value: 'youtube' },
        { label: 'Uploaded clip (autoplays muted, loops)', value: 'file' },
      ],
    },
    {
      name: 'youtubeUrl',
      label: 'YouTube URL',
      type: 'text',
      admin: { condition: (_, sibling) => sibling?.source === 'youtube' },
    },
    {
      // The player only loads on click, and the page never fetches YouTube's own thumbnail
      // (that would contact Google before the visitor chose to). Upload a still here instead.
      name: 'poster',
      label: 'Preview image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        condition: (_, sibling) => sibling?.source === 'youtube',
        description:
          'Shown before the video is loaded. Optional; without it a plain panel is shown.',
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
      admin: { condition: (_, sibling) => sibling?.source === 'file' },
    },
    { name: 'caption', type: 'text' },
  ],
}

export const BeforeAfterBlock: Block = {
  slug: 'beforeAfter',
  interfaceName: 'BeforeAfterBlock',
  labels: { singular: 'Before / after slider', plural: 'Before / after sliders' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'before', type: 'upload', relationTo: 'media', required: true },
        { name: 'after', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'beforeLabel', type: 'text', defaultValue: 'Before' },
        { name: 'afterLabel', type: 'text', defaultValue: 'After' },
      ],
    },
    { name: 'caption', type: 'text' },
  ],
}

export const CalloutBlock: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    {
      name: 'style',
      type: 'select',
      defaultValue: 'note',
      required: true,
      options: [
        { label: 'Note', value: 'note' },
        { label: 'Tip', value: 'tip' },
        { label: 'Warning', value: 'warning' },
        { label: 'Engine version', value: 'version' },
      ],
    },
    { name: 'title', type: 'text' },
    { name: 'body', type: 'textarea', required: true },
  ],
}

export const DownloadBlock: Block = {
  slug: 'download',
  interfaceName: 'DownloadBlock',
  labels: { singular: 'Download / play', plural: 'Download / play links' },
  fields: [
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'build',
      required: true,
      options: [
        { label: 'Downloadable build', value: 'build' },
        { label: 'itch.io page', value: 'itch' },
        { label: 'Steam page', value: 'steam' },
        { label: 'GitHub repository', value: 'github' },
        { label: 'Other link', value: 'link' },
      ],
    },
    { name: 'label', type: 'text', required: true },
    { name: 'url', label: 'URL', type: 'text', required: true },
    { name: 'description', type: 'text' },
  ],
}

export const EmbedBlock: Block = {
  slug: 'embed',
  interfaceName: 'EmbedBlock',
  labels: { singular: 'Embed', plural: 'Embeds' },
  fields: [
    {
      name: 'url',
      label: 'Embed URL',
      type: 'text',
      required: true,
      admin: { description: embedHelp },
      validate: (value: unknown) => (isAllowedEmbed(value) ? true : embedHelp),
    },
    { name: 'title', type: 'text', required: true, admin: { description: 'For screen readers.' } },
    {
      name: 'aspectRatio',
      type: 'select',
      defaultValue: '16/9',
      options: [
        { label: '16:9', value: '16/9' },
        { label: '4:3', value: '4/3' },
        { label: '1:1', value: '1/1' },
      ],
    },
    { name: 'caption', type: 'text' },
  ],
}

export const AdBlock: Block = {
  slug: 'ad',
  interfaceName: 'AdBlock',
  labels: { singular: 'Ad', plural: 'Ads' },
  admin: {
    // Shown in the editor so it is obvious where the ad will sit.
    disableBlockName: true,
  },
  fields: [
    {
      name: 'slot',
      label: 'Ad unit ID',
      type: 'text',
      admin: {
        placeholder: '1234567890',
        description:
          'The number AdSense shows as data-ad-slot. Leave empty to use the default in-article unit from Site settings → Ads. Nothing is shown (and no space is kept) if the ad cannot be filled.',
      },
      validate: (value: unknown) =>
        !value || (typeof value === 'string' && /^[0-9]{6,20}$/.test(value))
          ? true
          : 'An ad unit ID is digits only, e.g. 1234567890.',
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'in-article',
      options: [
        { label: 'In-article (blends into the text)', value: 'in-article' },
        { label: 'Display (responsive banner)', value: 'auto' },
      ],
    },
  ],
}

export const postBlocks: Block[] = [
  AdBlock,
  CodeBlock,
  GalleryBlock,
  VideoBlock,
  BeforeAfterBlock,
  CalloutBlock,
  DownloadBlock,
  EmbedBlock,
]
