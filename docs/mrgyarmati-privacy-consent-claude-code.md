# mrgyarmati.com — Privacy & Cookie Consent Implementation

> **Instruction file for Claude Code**  
> **Project:** mrgyarmati.com  
> **Purpose:** Audit and implement a small, bilingual privacy and consent system, including Google Analytics 4 consent control.  
> **Status:** Implementation brief — inspect the repository before changing code.

## 1. Your task

Implement a lightweight, accessible, bilingual (Hungarian and English) cookie-consent experience for **mrgyarmati.com**.

The website is a personal, content-led website. The consent UI should feel calm, clear and unobtrusive. It must explain the optional analytics purpose without using manipulative wording or making the visitor feel pressured to accept.

The immediate optional technology is **Google Analytics 4 (GA4)**. GA4 must not load or send data before the visitor has opted in to analytics. The visitor must be able to reject optional analytics just as easily as accepting it, change the choice later, and withdraw an earlier choice.

This file is an implementation brief, not legal advice. Implement the conservative technical behaviour below, but do not claim that code alone guarantees legal compliance. Flag any legal or controller-identity details that cannot be verified from the repository.

## 2. Known project context — verify against the repository

The following has been discussed for the site, but Claude Code must inspect the current project and configuration rather than assume versions, directory structure or integrations:

- Website: `mrgyarmati.com`
- Hosting/deployment: Vercel
- CMS: Payload CMS
- Database: Neon, production region discussed as EU / Frankfurt
- Object storage: Cloudflare R2, Western Europe location hint discussed
- Email delivery: Resend, Ireland / `eu-west-1` discussed
- Analytics: Google Analytics 4 setup is in progress
- Website content and UI are intended to be available in Hungarian and English
- The writing voice is natural, direct, approachable and professionally accurate (“Every Day Voice”).

Before implementation, inspect at least:

1. `package.json` and the lockfile to identify the framework and installed versions.
2. Existing locale/i18n routing and language-switching behaviour.
3. The root layout, document `<head>`, script-loading strategy and navigation implementation.
4. Any existing GA4, Google tag, Google Tag Manager, analytics or third-party embed code.
5. The existing footer and design-system components/tokens.
6. Existing Privacy Policy and any Cookie Policy route or content.
7. Existing cookie/local-storage utilities and current cookies set by the site.

Do not install a third-party CMP or add a new dependency unless the existing architecture makes a small first-party implementation impractical. Prefer existing project conventions and UI components.

## 3. Jurisdiction and implementation approach

The site is operated from the UK, while a significant part of its intended readership is in Hungary. Do not assume that the UK-only statistical-purpose exception can be used for all visitors. The UK PECR rules and any applicable EU/Hungarian rules need to be considered separately; the territorial application of GDPR and local ePrivacy implementations can depend on the actual activities and targeting, not merely the fact that a website can be opened from a country.

For this implementation, use one conservative global behaviour:

- Treat GA4 as optional analytics.
- Do not set/read GA4 analytics identifiers or load Google Analytics before affirmative analytics consent.
- Do not rely on the UK statistical-purpose exception for this GA4 setup.
- Do not use geolocation, IP-based jurisdiction detection or different consent behaviour by country.
- Keep the consent UI and policy information available in both Hungarian and English.

Relevant legal and official technical references are listed in section 12. Review them when implementing; do not copy a legal conclusion into the website without checking the current facts and scope.

## 4. Consent categories

For the current site, expose only the categories that are genuinely in use:

| Category | Initial state | Behaviour |
|---|---|---|
| Necessary | Always active | Only storage/access genuinely required for the site or to remember the visitor’s consent choice. It cannot be switched off in the preferences UI. |
| Analytics | Off / not granted | Google Analytics 4. Load only after the visitor explicitly enables this category. |

Do **not** display a Marketing category while the site has no marketing or advertising trackers. Do not create a pretend category for technologies that are not deployed. If a new optional technology is introduced later, audit it first and add a separately described category only when needed.

Do not classify all cookies from Vercel, Payload, Neon, Cloudflare, Resend or other infrastructure as “necessary” automatically. Inspect actual browser storage and document only the technologies and purposes that are really present.

The consent-preference storage itself may be treated as necessary only to remember and enforce the visitor’s choice. Keep it first-party and minimal; do not use it as an analytics identifier.

## 5. User experience and copy

### 5.1 Initial banner behaviour

- Show the banner when there is no valid saved consent decision.
- Do not show it again while a valid decision remains in force, unless the consent/purpose version changes and a fresh choice is genuinely needed.
- Use a compact banner, preferably fixed near the bottom of the viewport, without a full-screen dark overlay.
- Do not block reading or browsing the website.
- Use the existing design system, typography, spacing and colour tokens. Do not invent a new visual language.
- The banner must work on narrow mobile screens and desktop.
- The banner must not appear again immediately after the visitor saves a choice.

### 5.2 First-level buttons

Show three clear actions, with **Accept analytics** and **Reject optional** equally easy to find and use:

- Accept analytics
- Reject optional
- Preferences

Do not make “Reject optional” a small text link while “Accept” is a large prominent button. Do not preselect optional toggles. Do not use wording such as “Help us by accepting”, “We need cookies”, or any dark-pattern copy.

Because Analytics is currently the only optional category, “Accept analytics” is clearer than a vague “Accept all”. If other genuinely optional categories are added later, revisit the labels to make them accurate.

### 5.3 English copy

**Title:** Your privacy matters

**Body:** We use essential storage to make this website work. With your permission, we also use Google Analytics to understand how visitors use the site and improve its content. You can change your choice at any time.

**Buttons:**
- Accept analytics
- Reject optional
- Preferences

### 5.4 Hungarian copy

**Title:** Fontos számunkra az adatvédelem

**Body:** Az oldal működéséhez szükséges technológiákat használunk. Ha engedélyezed, a Google Analytics segítségével azt is megnézzük, hogyan használják az olvasók az oldalt, hogy jobbá tehessük a tartalmat. A döntésedet később bármikor módosíthatod.

**Gombok:**
- Analitika engedélyezése
- Nem kérem
- Beállítások

Use the site’s existing locale resolver. Do not invent a second, conflicting language-detection mechanism. If the app already uses route-based locale, that must be the source of truth. Use the existing default locale as the fallback.

### 5.5 Preferences panel

The panel must show:

- **Necessary / Szükséges** — always active, with a short explanation.
- **Analytics / Analitika** — optional, off by default, with a clear explanation that it enables Google Analytics 4.

The visitor must be able to save a custom choice. With only one optional category, the panel should remain simple.

Suggested explanatory copy:

**EN — Necessary:** These technologies are required for the website to work and to remember your privacy choices.

**EN — Analytics:** Allows Google Analytics to collect information about how visitors use the website. This helps us understand which content is useful and improve the site.

**HU — Szükséges:** Ezek a technológiák az oldal működéséhez és az adatvédelmi beállításaid megjegyzéséhez szükségesek.

**HU — Analitika:** Lehetővé teszi, hogy a Google Analytics információkat gyűjtsön arról, hogyan használják a látogatók az oldalt. Ezek az adatok segítenek megérteni, mely tartalmak hasznosak, és hogyan fejleszthetjük a weboldalt.

### 5.6 Reopening and withdrawal

- Add a persistent **Cookie Preferences / Süti beállítások** link to the site footer (or the existing legal/privacy links area).
- This link must reopen the preferences panel on every relevant page, even after consent has already been saved.
- A visitor must be able to switch Analytics off after previously enabling it.
- Saving “Analytics off” must update the saved preference, stop future GA4 collection and remove GA4 cookies where feasible.
- Do not require the visitor to clear browser storage manually to withdraw consent.

## 6. Consent storage and state model

Inspect existing project patterns first. Use a small first-party consent record; do not send the consent decision to Payload or another backend unless there is a documented requirement.

A suitable minimal record is:

```ts
 type ConsentPreferences = {
   version: number;
   analytics: boolean;
   decidedAt: string; // ISO 8601 timestamp
 };
```

Implementation requirements:

- Use a versioned record so a material change in purposes/categories can trigger a fresh choice.
- The initial state must be `unknown` / `unresolved`, not “granted”.
- Treat a missing, malformed or unsupported-version record as no valid consent: optional categories remain off and the banner is shown.
- Persist only the necessary information. Do not store IP addresses, fingerprints, full user agents or page history in the consent record.
- Use a configurable retention/expiry period. A 180-day default is a reasonable product starting point, **not a claim that the law mandates 180 days**. Make the duration easy to change after legal review.
- Use a first-party storage mechanism consistent with the app. If using a cookie, set appropriate `Path`, `SameSite=Lax`, `Secure` in production and a bounded `Max-Age`. Do not set a broad `Domain` attribute unless the current canonical-domain setup requires it.
- Keep the consent record separate from any newsletter subscription or account preferences.
- Do not use a server-side cache or shared state that could leak one visitor’s choice to another.

Suggested states:

```ts
 type ConsentState =
   | { status: 'unknown' }
   | { status: 'saved'; analytics: boolean; decidedAt: string; version: number };
```

The exact types may be adapted to project conventions, but the fail-closed behaviour must remain.

## 7. Google Analytics 4 integration

### 7.1 Audit before coding

Determine whether GA4 is currently installed directly with `gtag.js`, through Google Tag Manager, via a Next.js integration, or through another library. Search the entire repository and inspect the production configuration. Do not add a second integration if one already exists.

Use the existing GA Measurement ID if already configured. Otherwise use an environment variable such as `NEXT_PUBLIC_GA_MEASUREMENT_ID`; never hardcode a real measurement ID in source code. Document the required Vercel environment variable without exposing secrets.

### 7.2 Required loading behaviour

Use Google’s **Basic Consent Mode** approach for this project:

- Before a valid opt-in, do not load the Google tag, GA4 library or a GTM container that can fire GA4.
- Do not send page views, events, consent pings or other analytics requests before opt-in.
- A visitor who rejects optional analytics must generate no GA4 network requests.
- Only after the visitor explicitly enables Analytics may the GA tag be loaded and collection begin.
- If the visitor has previously granted Analytics and that valid choice is read on a later page load, GA4 may load after the saved choice has been read and validated.
- If consent cannot be read, fails to initialise or is invalid, keep Analytics disabled.

If Consent Mode APIs are used, set default consent to denied before loading Google code. When Analytics is granted, update only the relevant analytics permission. Keep advertising-related consent denied because the site is not currently using Google Ads or advertising personalisation:

- `analytics_storage`: granted only after Analytics opt-in; otherwise denied.
- `ad_storage`: denied.
- `ad_user_data`: denied.
- `ad_personalization`: denied.

Do not grant advertising permissions just because a visitor accepts analytics. Do not switch to Advanced Consent Mode or send cookieless pings on rejection without a separate, explicit product and legal decision.

### 7.3 Single-page navigation and page views

Inspect the actual router before implementing page-view tracking.

- Ensure exactly one page view is sent for the initial page after opt-in.
- Ensure subsequent client-side navigations are tracked once each, but only while Analytics consent is true.
- Prevent duplicate page views caused by automatic `gtag` page views plus a route-change effect.
- If using explicit page-view events, disable automatic page-view sending where appropriate and send the initial and subsequent page views through one well-defined path.
- Avoid sending sensitive or personal data. Do not include email addresses, form values, authentication tokens, password-reset tokens or other identifiers in page URLs, titles or event parameters.
- By default, strip query parameters and fragments from the page URL sent to Analytics unless a specific, reviewed need exists. Never forward sensitive query parameters.

### 7.4 Withdrawal

When Analytics is switched off:

- Update the stored preference immediately.
- Stop subsequent page-view and event calls.
- Use Google’s supported consent/update and opt-out controls appropriate to the existing GA integration.
- Remove GA4 first-party cookies created by this site where technically feasible, using the correct host/domain and path variants discovered during implementation.
- Ensure that a reload or client navigation does not initialise GA4 again.
- Do not claim that previously transmitted analytics data can be recalled.

If the installed Google integration cannot reliably stop collection after withdrawal, explain the limitation and implement a safe reload/disable strategy rather than silently leaving tracking active.

### 7.5 No analytics before consent — hard requirement

A UI state alone is not enough. The actual Google scripts and network calls must be blocked. Verify with a clean browser profile and browser Network/Application panels.

## 8. Cookie Policy and Privacy Policy

Inspect the existing policy pages before editing. Preserve their existing structure, facts and established voice.

Create or update a bilingual Cookie Policy page using the project’s existing route and content conventions. If the project stores legal copy in Payload CMS, follow that model rather than duplicating hardcoded content in several places.

The Cookie Policy must list only technologies verified in the current implementation. For each actual cookie or storage item, document as applicable:

- Name/key
- Provider / first-party or third-party status
- Purpose
- Category
- Whether it is essential or optional
- Lifetime/expiry as actually configured or documented by the provider
- Relevant third-party information and privacy-policy link

Do not guess cookie names, durations, Google processing locations, data-retention settings, transfers or the identity/address of the data controller. If a required fact is not known, add a clear TODO for the site owner and report it in your final summary; do not publish a fabricated value.

Update the Privacy Policy only where the current text is inconsistent with the verified GA4 implementation. Make sure the policy explains the purpose, provider, data categories, lawful basis/consent approach, withdrawal route and any relevant international-transfer information that can be verified. Do not invent the controller’s legal identity or contact details.

The consent banner is not a replacement for a Cookie Policy or Privacy Policy.

## 9. Other third-party content and services

Audit existing embeds and externally loaded scripts. Do not assume they are covered by the GA4 Analytics category.

- If YouTube videos are embedded, inspect whether the current embed causes third-party requests before interaction. Prefer a click-to-load placeholder or another implementation that prevents unnecessary third-party loading before the visitor chooses to play the video. Document the actual behaviour.
- If another analytics, map, social, video, advertising or tracking service is found, do not silently load it under the GA4 toggle. Report it and propose a separately described category/consent treatment.
- Resend newsletter subscription and email delivery are not automatically browser-cookie categories. Keep newsletter opt-in and unsubscribe logic separate from cookie consent.

## 10. Accessibility and quality

The implementation must:

- Be keyboard accessible.
- Use semantic buttons, labels and controls.
- Have visible focus states and sufficient contrast.
- Provide clear accessible names for all controls.
- Associate the banner and preferences panel with their headings and descriptions.
- Support Escape/close behaviour appropriately in the preferences panel without accidentally saving a choice.
- Avoid focus traps in a non-modal banner. If the preferences panel is modal, manage focus correctly and restore focus to the opener when it closes.
- Respect reduced-motion preferences.
- Work at small viewport widths without horizontal scrolling.
- Not obscure essential page controls or create an inaccessible sticky overlay.
- Match the site’s existing visual style rather than introducing a generic CMP look.

## 11. Tests and acceptance criteria

Add tests using the project’s existing test framework. Do not introduce a new testing framework just for this feature.

### Consent state and UI

- [ ] New visitor sees the banner in the correct locale.
- [ ] No optional consent is preselected.
- [ ] “Accept analytics” stores `analytics: true`.
- [ ] “Reject optional” stores `analytics: false`.
- [ ] Saving custom preferences stores exactly the selected choices.
- [ ] Necessary storage is always active and cannot be toggled off.
- [ ] Saved choice persists after reload and across internal navigation.
- [ ] Missing, malformed or outdated consent is treated as unresolved/denied.
- [ ] Footer preference link opens the settings panel after a choice has been saved.
- [ ] Visitor can withdraw analytics consent later.
- [ ] Hungarian and English UI copy is complete and consistent.

### GA4 network and storage

- [ ] On a clean profile before a choice, no GA/GTM script is loaded and no Google Analytics request is sent.
- [ ] After rejecting optional analytics, reload and navigate: no GA/GTM script, analytics request or `_ga` cookie is created.
- [ ] After accepting analytics, the configured GA4 tag loads and the expected page view is recorded.
- [ ] A previously saved analytics opt-in is respected on the next visit.
- [ ] SPA navigation sends exactly one page view per route change.
- [ ] Switching analytics off stops future events and removes GA cookies where feasible.
- [ ] Reloading after withdrawal does not re-enable GA4.
- [ ] No advertising consent is granted.
- [ ] No personally identifiable information is sent in URLs or event parameters.

### General quality

- [ ] No duplicate GA4 integration exists.
- [ ] No hydration errors or console errors are introduced.
- [ ] Existing site routes, language switching, footer and content remain functional.
- [ ] Tests, type checks, lint and build pass using the existing project scripts.
- [ ] The Cookie Policy matches the actual deployed browser behaviour.

## 12. Official references

Use these as implementation references and verify current versions when working:

1. **Hungary — Act C of 2003 on Electronic Communications, section 155(4)** (National Legislation Database):  
   https://njt.jog.gov.hu/jogszabaly/2003-100-00-00.24
2. **EU — Your Europe: Online privacy and cookies**. Explains the distinction between strictly necessary cookies and technologies that require prior consent, user information, specific choices and withdrawal:  
   https://europa.eu/youreurope/business/growing-a-business/digitalising-a-business/online-privacy/index_en.htm
3. **GDPR — Article 3, territorial scope** (EUR-Lex). Applicability to non-EU controllers depends on the circumstances described in Article 3; mere accessibility is not enough on its own:  
   https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
4. **Google — Set up Consent Mode on websites**. Includes Basic Consent Mode and loading tags only after consent:  
   https://developers.google.com/tag-platform/security/guides/consent
5. **Google — Consent Mode overview**. Explains the distinction between Basic and Advanced Consent Mode:  
   https://developers.google.com/tag-platform/security/concepts/consent-mode
6. **UK ICO — What are the exceptions?**. Describes the narrow UK statistical-purposes exception and its conditions; do not assume it applies to the current GA4 implementation or to visitors outside the UK:  
   https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/
7. **NAIH — Cookie consent framework decision (NAIH-3195/2022)**:  
   https://naih.hu/hatarozatok-vegzesek/file/620-weboldal-suti-hozzajarulas-keretrendszerenek-jogi-megfelelosege

## 13. Implementation workflow for Claude Code

1. **Audit first.** Inspect the repository and report the current framework/version, locale mechanism, GA integration (if any), cookies/storage, policy routes and relevant UI patterns.
2. **Plan against the actual code.** Identify the smallest set of files and components required. Do not assume the project is on a particular Next.js or Payload version.
3. **Implement the consent state and UI.** Use existing component conventions and both locales.
4. **Integrate GA4 safely.** Gate the existing or new integration behind explicit analytics consent; avoid duplicate tags.
5. **Add the persistent preferences entry point.** Ensure it works after the initial banner is dismissed.
6. **Review policy content.** Add/update only what can be verified. Leave explicit owner TODOs for missing legal/vendor facts.
7. **Test.** Run relevant automated tests, type checking, linting and production build. Perform or document the browser network checks listed above.
8. **Summarise.** Report changed files, implementation decisions, environment variables required, tests run, any existing third-party scripts found, and any unresolved questions requiring the site owner or legal adviser.

### Important implementation guardrails

- Do not begin by installing a CMP package.
- Do not add marketing or advertising categories unless those services are actually deployed.
- Do not load GA4 before analytics consent.
- Do not infer legal entity information, controller address, vendor retention periods or cookie lifetimes.
- Do not change the website’s existing language-routing strategy.
- Do not replace or rewrite existing legal documents wholesale; make narrowly scoped, evidence-based edits.
- Do not claim “GDPR compliant” or “fully legally compliant” in code comments, UI copy or the final report.
