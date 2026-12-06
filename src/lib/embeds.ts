/**
 * Sites that the Embed block may load in an iframe. The same list is enforced by the
 * Content-Security-Policy `frame-src` directive in next.config.ts — change both together.
 * Extra origins can be added without a code change via EMBED_EXTRA_ORIGINS (comma-separated).
 */
const allowedHosts = [
  /^www\.shadertoy\.com$/,
  /^codepen\.io$/,
  /^itch\.io$/,
  /\.itch\.zone$/,
  /\.itch\.io$/,
]

const extraOrigins = (process.env.EMBED_EXTRA_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

export function isAllowedEmbed(value: unknown): boolean {
  if (typeof value !== 'string') return false
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:') return false
  if (allowedHosts.some((pattern) => pattern.test(url.hostname))) return true
  return extraOrigins.some((allowed) => {
    try {
      return new URL(allowed).origin === url.origin
    } catch {
      return false
    }
  })
}

export const embedHelp =
  'An https:// embed URL from Shadertoy, CodePen or itch.io (e.g. https://www.shadertoy.com/embed/XXXX). Other sites must be added to EMBED_EXTRA_ORIGINS first.'
