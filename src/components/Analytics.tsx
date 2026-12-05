import Script from 'next/script'

import { analytics, consentMode } from '@/lib/analytics'

import { ConsentBanner, GoogleCmpGate } from './ConsentBanner'

/** Renders nothing unless an analytics or advertising provider is configured in the environment. */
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
      {consentMode === 'banner' && <ConsentBanner />}
      {consentMode === 'google' && <GoogleCmpGate />}
    </>
  )
}
