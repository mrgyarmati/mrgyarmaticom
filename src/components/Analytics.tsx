import Script from 'next/script'

import { analytics, needsConsent } from '@/lib/analytics'

import { ConsentBanner } from './ConsentBanner'

/** Renders nothing unless an analytics provider is configured in the environment. */
export function Analytics() {
  return (
    <>
      {analytics.umami && (
        <Script
          src={analytics.umami.src}
          data-website-id={analytics.umami.websiteId}
          data-do-not-track="true"
          strategy="afterInteractive"
        />
      )}
      {analytics.plausible && (
        <Script
          src={analytics.plausible.src}
          data-domain={analytics.plausible.domain}
          strategy="afterInteractive"
        />
      )}
      {needsConsent && <ConsentBanner />}
    </>
  )
}
