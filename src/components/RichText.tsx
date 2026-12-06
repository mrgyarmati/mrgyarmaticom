import type {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedLinkNode,
} from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'

import type {
  AdBlock as AdBlockData,
  BeforeAfterBlock,
  CalloutBlock,
  CodeBlock as CodeBlockData,
  DownloadBlock,
  EmbedBlock,
  GalleryBlock,
  VideoBlock,
} from '@/payload-types'

import { type Locale, localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { createHeadingIds, nodeText, populated, youtubeId } from '@/lib/content'
import { isAllowedEmbed } from '@/lib/embeds'

import { AdBlock } from './Ads'
import { BeforeAfter } from './blocks/BeforeAfter'
import { ClickToLoad } from './blocks/ClickToLoad'
import { CodeBlock } from './blocks/Code'
import { Gallery, type GalleryItem } from './blocks/Gallery'
import { Icon, type IconName } from './Icons'
import { MediaImage, mediaSrc } from './MediaImage'

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<
      | AdBlockData
      | BeforeAfterBlock
      | CalloutBlock
      | CodeBlockData
      | DownloadBlock
      | EmbedBlock
      | GalleryBlock
      | VideoBlock
    >

const internalDocToHref =
  (locale: Locale) =>
  ({ linkNode }: { linkNode: SerializedLinkNode }) => {
    const { relationTo, value } = linkNode.fields.doc ?? {}
    const slug = value && typeof value === 'object' ? (value as { slug?: string }).slug : undefined
    if (!slug) return localePath(locale, '/')
    return localePath(locale, relationTo === 'projects' ? `/projects/${slug}` : `/blog/${slug}`)
  }

const calloutIcons: Record<CalloutBlock['style'], IconName> = {
  note: 'info',
  tip: 'tip',
  warning: 'warning',
  version: 'version',
}

const downloadIcons: Record<DownloadBlock['kind'], IconName> = {
  build: 'download',
  itch: 'gamepad',
  steam: 'gamepad',
  github: 'code',
  link: 'external',
}

function Caption({ children }: { children?: string | null }) {
  return children ? <figcaption className="meta mt-2 text-center">{children}</figcaption> : null
}

/** Third-party frames are sandboxed and only load when the visitor asks (see ClickToLoad). */
const frameSandbox = 'allow-scripts allow-same-origin allow-popups allow-presentation'

/** A preview image from the site's own media storage, if one is set. */
function posterOf(value: VideoBlock['poster']) {
  const media = populated(value)
  return media?.url ? { src: mediaSrc(media.url), alt: media.alt } : null
}

const convertersFor =
  (locale: Locale): JSXConvertersFunction<NodeTypes> =>
  ({ defaultConverters }) => {
    const dict = getDictionary(locale).blocks
    // One id generator per render, walking headings in the same order as getToc().
    const nextId = createHeadingIds()

    return {
      ...defaultConverters,
      ...LinkJSXConverter({ internalDocToHref: internalDocToHref(locale) }),

      heading: ({ node, nodesToJSX }) => {
        const Tag = node.tag
        const id = nextId(nodeText(node as Parameters<typeof nodeText>[0]).trim())
        return (
          <Tag id={id}>
            <a href={`#${id}`} className="heading-anchor">
              {nodesToJSX({ nodes: node.children })}
            </a>
          </Tag>
        )
      },

      upload: ({ node }) => {
        const media = populated(node.value as never) as Parameters<typeof MediaImage>[0]['media']
        return (
          <figure>
            <MediaImage
              media={media}
              sizes="(min-width: 768px) 640px, 100vw"
              className="w-full rounded-xl border border-line"
            />
            <Caption>{typeof media === 'object' ? media?.caption : null}</Caption>
          </figure>
        )
      },

      blocks: {
        ad: ({ node }) => <AdBlock {...node.fields} locale={locale} />,

        code: ({ node }) => <CodeBlock {...node.fields} locale={locale} />,

        gallery: ({ node }) => {
          const items: GalleryItem[] = []
          for (const row of node.fields.images ?? []) {
            const media = populated(row.image)
            if (!media?.url) continue
            items.push({
              src: mediaSrc(media.url),
              alt: media.alt,
              caption: row.caption || media.caption,
              width: media.width ?? 1600,
              height: media.height ?? 900,
            })
          }
          return items.length ? <Gallery items={items} /> : null
        },

        video: ({ node }) => {
          const { source, youtubeUrl, file, caption, poster } = node.fields
          if (source === 'youtube') {
            const id = youtubeId(youtubeUrl)
            if (!id) return null
            return (
              <figure>
                <ClickToLoad
                  kind="youtube"
                  src={`https://www.youtube-nocookie.com/embed/${id}`}
                  title={caption || dict.video}
                  poster={posterOf(poster)}
                  sandbox={frameSandbox}
                />
                <Caption>{caption}</Caption>
              </figure>
            )
          }
          const media = populated(file)
          if (!media?.url) return null
          return (
            <figure>
              <video
                src={mediaSrc(media.url)}
                className="w-full rounded-xl border border-line"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                aria-label={media.alt}
              />
              <Caption>{caption || media.caption}</Caption>
            </figure>
          )
        },

        beforeAfter: ({ node }) => {
          const before = populated(node.fields.before)
          const after = populated(node.fields.after)
          if (!before?.url || !after?.url) return null
          return (
            <figure>
              <BeforeAfter
                before={{
                  src: mediaSrc(before.url),
                  alt: before.alt,
                  label: node.fields.beforeLabel || dict.before,
                }}
                after={{
                  src: mediaSrc(after.url),
                  alt: after.alt,
                  label: node.fields.afterLabel || dict.after,
                }}
                width={after.width ?? 16}
                height={after.height ?? 9}
              />
              <Caption>{node.fields.caption}</Caption>
            </figure>
          )
        },

        callout: ({ node }) => {
          const { style, title, body } = node.fields
          const warning = style === 'warning'
          return (
            <aside
              className={`flex gap-3 rounded-xl border px-[18px] py-4 ${
                warning ? 'border-accent-line bg-accent-wash' : 'border-line bg-card'
              }`}
            >
              <Icon name={calloutIcons[style]} className="mt-1 shrink-0 text-accent-text" />
              <div>
                <p className="font-sans text-sm leading-6 font-bold text-ink">
                  {title || dict.callout[style]}
                </p>
                <p className="small-copy mt-1 whitespace-pre-line">{body}</p>
              </div>
            </aside>
          )
        },

        download: ({ node }) => {
          const { kind, label, url, description } = node.fields
          return (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="unstyled flex items-center gap-4 rounded-xl border border-line bg-card px-5 py-4 transition-colors hover:border-line-strong"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-on-accent">
                <Icon name={downloadIcons[kind]} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-sm font-bold text-ink">{label}</span>
                {description && <span className="small-copy block">{description}</span>}
              </span>
              <Icon name="external" className="shrink-0 text-muted" />
            </a>
          )
        },

        embed: ({ node }) => {
          const { url, title, aspectRatio, caption } = node.fields
          if (!isAllowedEmbed(url)) return null
          return (
            <figure>
              <ClickToLoad
                kind="embed"
                src={url}
                title={title}
                ratio={aspectRatio || '16/9'}
                sandbox={frameSandbox}
              />
              <Caption>{caption}</Caption>
            </figure>
          )
        },
      },
    }
  }

export function RichText({
  data,
  locale,
  className = 'prose',
}: {
  data: unknown
  locale: Locale
  className?: string
}) {
  if (!data) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={convertersFor(locale)}
      className={className}
    />
  )
}
