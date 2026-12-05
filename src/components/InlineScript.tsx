/**
 * An inline script that runs while the browser parses the server HTML (before first paint).
 * On the client React never executes script tags it renders, and warns about them, so there
 * the type is inert `text/plain`; `suppressHydrationWarning` covers the difference.
 * Pattern from the Next.js "preventing flash before hydration" guide.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
