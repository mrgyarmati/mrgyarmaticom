import { notFound } from 'next/navigation'

/**
 * Catch-all for addresses that match no page, so they get the site's own 404 page
 * (with header, footer and the right language) instead of the framework default.
 */
export default function UnknownPage() {
  notFound()
}
