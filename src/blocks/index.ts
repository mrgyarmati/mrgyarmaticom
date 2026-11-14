import type { Block } from 'payload'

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
      admin: {
        description:
          'The iframe URL — e.g. https://www.shadertoy.com/embed/XXXX, a CodePen embed URL, or a hosted WebGL build.',
      },
      validate: (value: unknown) =>
        typeof value === 'string' && /^https:\/\//.test(value)
          ? true
          : 'Embeds must use an https:// URL.',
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

export const postBlocks: Block[] = [
  CodeBlock,
  GalleryBlock,
  VideoBlock,
  BeforeAfterBlock,
  CalloutBlock,
  DownloadBlock,
  EmbedBlock,
]
