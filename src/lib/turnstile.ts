import { clientIp } from './rate-limit'

/**
 * Cloudflare Turnstile: an invisible-by-default human check for the public forms.
 * Optional — enabled when both NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set.
 */
export const turnstileEnabled = Boolean(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY,
)

/** Verifies the token the widget added to the form. Always true when Turnstile is not configured. */
export async function passesTurnstile(formData: FormData): Promise<boolean> {
  if (!turnstileEnabled) return true

  const token = formData.get('cf-turnstile-response')
  if (typeof token !== 'string' || !token || token.length > 2048) return false

  try {
    const body = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY as string,
      response: token,
    })
    const ip = await clientIp()
    if (ip !== 'unknown') body.set('remoteip', ip)

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    })
    const result = (await res.json()) as { success?: boolean }
    return result.success === true
  } catch {
    // Cloudflare unreachable: fail closed. Comments are moderated anyway, so a retry costs little.
    return false
  }
}
