export const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)

/** URL the admin panel opens to show a draft: turns on Next.js draft mode, then redirects. */
export function previewUrl(path: string): string {
  const params = new URLSearchParams({ path, secret: process.env.PREVIEW_SECRET || '' })
  return `${serverUrl}/next/preview?${params.toString()}`
}
