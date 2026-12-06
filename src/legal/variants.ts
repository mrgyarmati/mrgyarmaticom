import type { Locale } from '@/i18n/config'
import { CONSENT_KEY, CONSENT_MAX_AGE_DAYS } from '@/lib/consent'

import { legalDocs, type LegalSlug } from './content'

/**
 * Facts that depend on how the site is configured, applied to the base text in ./content.ts:
 *
 * - The list of first-party browser storage (always; checked against the code and a clean browser).
 * - When Google Analytics is configured (NEXT_PUBLIC_GA_ID), the "not active" sentences are
 *   swapped for a description of the consent-gated GA4 set-up. Cookie names and lifetimes are
 *   Google's documented values: https://support.google.com/analytics/answer/11397207
 *
 * Every `find` must occur exactly once in its document (tests/int/legal.int.spec.ts checks this).
 */
type Swap = { find: string; replace: string }

const storageTable: Record<Locale, (analytics: boolean) => string> = {
  hu: (analytics) =>
    [
      'A weboldal jelenleg az alábbi saját (első fél) böngészőtárhely-elemeket használja:',
      '',
      '| Név | Típus | Cél | Időtartam |',
      '|---|---|---|---|',
      '| `theme` | Helyi tárhely (local storage) | A világos vagy sötét megjelenés megjegyzése, ha a látogató átváltja | Amíg a böngészőben nem törlöd |',
      ...(analytics
        ? [
            `| \`${CONSENT_KEY}\` | Helyi tárhely (local storage) | A süti-beállításaid (Analitika igen/nem) és a döntés időpontjának megjegyzése | ${CONSENT_MAX_AGE_DAYS} nap, utána újra rákérdezek |`,
          ]
        : []),
      '',
      'A tartalomkezelő felületre (`/admin`) bejelentkezve egy hitelesítési süti (`payload-token`) jön létre. Ez csak a weboldal szerkesztőjét érinti, a látogatókat nem.',
    ].join('\n'),
  en: (analytics) =>
    [
      'The website currently uses the following first-party browser storage:',
      '',
      '| Name | Type | Purpose | Duration |',
      '|---|---|---|---|',
      '| `theme` | Local storage | Remembers the light or dark appearance if you switch it | Until you clear it in your browser |',
      ...(analytics
        ? [
            `| \`${CONSENT_KEY}\` | Local storage | Remembers your cookie choices (Analytics on/off) and when you made them | ${CONSENT_MAX_AGE_DAYS} days, after which I ask again |`,
          ]
        : []),
      '',
      'Signing in to the content management area (`/admin`) creates an authentication cookie (`payload-token`). This only affects the website editor, not visitors.',
    ].join('\n'),
}

const always: Record<Locale, Partial<Record<LegalSlug, (analytics: boolean) => Swap[]>>> = {
  hu: {
    cookies: (analytics) => [
      {
        find: 'A jogszabály szerint szigorúan szükséges technológiákhoz nem kell előzetes hozzájárulást kérni. Erről azonban megfelelő tájékoztatást kell adni.',
        replace: `A jogszabály szerint szigorúan szükséges technológiákhoz nem kell előzetes hozzájárulást kérni. Erről azonban megfelelő tájékoztatást kell adni.\n\n${storageTable.hu(analytics)}`,
      },
    ],
  },
  en: {
    cookies: (analytics) => [
      {
        find: 'The law does not require prior consent for technologies that are strictly necessary for a service requested by the visitor. They must still be explained clearly.',
        replace: `The law does not require prior consent for technologies that are strictly necessary for a service requested by the visitor. They must still be explained clearly.\n\n${storageTable.en(analytics)}`,
      },
    ],
  },
}

const gaCookiesHu = `| Név | Szolgáltató | Cél | Kategória | Időtartam |
|---|---|---|---|---|
| \`_ga\` | Google Analytics (a weboldal domainjén) | A látogatók megkülönböztetése | Analitika (választható) | 2 év |
| \`_ga_<azonosító>\` | Google Analytics (a weboldal domainjén) | A munkamenet állapotának megőrzése | Analitika (választható) | 2 év |`

const gaCookiesEn = `| Name | Provider | Purpose | Category | Duration |
|---|---|---|---|---|
| \`_ga\` | Google Analytics (on this website's domain) | Distinguishes visitors | Analytics (optional) | 2 years |
| \`_ga_<container-id>\` | Google Analytics (on this website's domain) | Keeps session state | Analytics (optional) | 2 years |`

const withAnalytics: Record<Locale, Partial<Record<LegalSlug, Swap[]>>> = {
  hu: {
    privacy: [
      {
        find: '| Jogszabályi kötelezettségek teljesítése |',
        replace:
          '| Látogatottság mérése (Google Analytics) | Sütiben tárolt álnevesített azonosítók, a megtekintett oldalak webcíme és címe, böngésző- és eszközadatok | Hozzájárulás, amelyet a süti-beállításokban bármikor visszavonhatsz |\n| Jogszabályi kötelezettségek teljesítése |',
      },
      {
        find: `A tájékoztató utolsó frissítésekor a Google Analytics, a Google Ads követőkódjai és a Google AdSense még nincsenek aktiválva a weboldalon.

Ha a jövőben ilyen szolgáltatásokat vezetek be, előzetesen frissítem ezt a tájékoztatót és – ahol a jogszabály megköveteli – a nem szükséges sütik vagy hasonló technológiák betöltése előtt hozzájárulást kérek. A hirdetési és analitikai eszközök nem töltődhetnek be a szükséges hozzájárulás megszerzése előtt.`,
        replace: `A weboldal a Google Analytics 4 szolgáltatást használja, de csak akkor, ha a süti-beállításoknál az Analitika kategóriát kifejezetten engedélyezed. Amíg ezt nem teszed meg, a Google Analytics nem töltődik be, és a weboldal nem küld neki adatot.

Ha engedélyezed, a Google Analytics sütiben tárolt álnevesített azonosítók segítségével rögzíti, mely oldalakat nézed meg (az oldal webcímét lekérdezési paraméterek nélkül, valamint a címét). A Google emellett technikai adatokat – például böngésző- és eszközadatokat, valamint az IP-címből származtatott hozzávetőleges helyadatot – is kezelhet. Az adatokat arra használom, hogy lássam, mely tartalmak hasznosak, és hogyan fejleszthetem az oldalt.

Az adatkezelés jogalapja a hozzájárulásod. A hirdetési célú hozzájárulásokat a weboldal mindig elutasítottként jelzi a Google felé. A döntésedet bármikor megváltoztathatod vagy visszavonhatod az oldal alján található „Süti beállítások” hivatkozással; ekkor a további adatgyűjtés leáll, és a weboldal – ahol ez technikailag lehetséges – törli a Google Analytics sütijeit. A korábban már elküldött adatokat a visszavonás nem érinti.

A Google az adatokat az Egyesült Királyságon és az Európai Gazdasági Térségen kívül, többek között az Egyesült Államokban is kezelheti. A Google Analytics az eseményadatokat 2 hónapig, a felhasználói szintű adatokat 14 hónapig őrzi meg; egy látogató adatainak megőrzési ideje minden újabb tőle érkező eseménnyel újraindul. A Google adatvédelmi tájékoztatója: https://policies.google.com/privacy

A Google Ads követőkódjai és a Google AdSense nincsenek aktiválva a weboldalon. Ha a jövőben bevezetem őket, előtte frissítem ezt a tájékoztatót, és hozzájárulást kérek.`,
      },
    ],
    cookies: [
      {
        find: 'A weboldal működéséhez szükséges technikai megoldásokon túl a Google Analytics, a Google Ads és a Google AdSense a tájékoztató frissítésekor még nem aktívak.',
        replace:
          'A weboldal a működéséhez szükséges technológiákat használja (lásd a 3. pontot). A Google Analytics csak akkor töltődik be, ha a süti-beállításoknál engedélyezed (lásd az 5. pontot). A Google Ads és a Google AdSense a tájékoztató frissítésekor nem aktív.',
      },
      {
        find: `A Google Analytics, Google Ads követőkódjai és Google AdSense jelenleg nem aktívak.

Ezek későbbi aktiválása előtt frissíteni kell ezt a tájékoztatót a tényleges technológiák, célok, szolgáltatók és megőrzési idők megadásával. A nem szükséges analitikai vagy hirdetési technológiák csak a szükséges hozzájárulás megszerzése után tölthetők be, kivéve, ha egy konkrét beállítás igazolhatóan jogszabályi kivétel alá esik.`,
        replace: `A Google Analytics 4 csak akkor töltődik be, ha a süti-beállításoknál az Analitika kategóriát engedélyezed. Előtte a weboldal nem tölt be Google-szkriptet, és nem küld adatot a Google Analyticsnek. A hirdetési célú hozzájárulásokat a weboldal mindig elutasítottként jelzi.

Engedélyezés után a Google Analytics az alábbi sütiket helyezheti el. Az időtartamok a Google dokumentációja szerintiek: https://support.google.com/analytics/answer/11397207

${gaCookiesHu}

Ha később kikapcsolod az Analitika kategóriát, a weboldal leállítja a további adatgyűjtést, és – ahol ez technikailag lehetséges – törli ezeket a sütiket.

A Google Ads követőkódjai és a Google AdSense jelenleg nem aktívak. Bevezetésük előtt frissítem ezt a tájékoztatót a tényleges technológiák, célok, szolgáltatók és megőrzési idők megadásával.`,
      },
      {
        find: 'Ha a weboldal a jövőben analitikai vagy hirdetési technológiákat vezet be, olyan hozzájárulás-kezelő felületet biztosítok, amely lehetővé teszi a nem szükséges kategóriák elfogadását, elutasítását és a korábbi döntés későbbi módosítását.',
        replace:
          'A nem szükséges kategóriákról (jelenleg: Analitika) az első látogatáskor megjelenő sávban dönthetsz, és a döntésedet bármikor megváltoztathatod vagy visszavonhatod az oldal alján található „Süti beállítások” hivatkozással.',
      },
    ],
  },
  en: {
    privacy: [
      {
        find: '| Meeting legal obligations |',
        replace:
          '| Measuring visits (Google Analytics) | Pseudonymous identifiers stored in cookies, the address and title of pages viewed, browser and device information | Consent, which you can withdraw at any time in your cookie preferences |\n| Meeting legal obligations |',
      },
      {
        find: `At the date this notice was last updated, Google Analytics, Google Ads tracking tags and Google AdSense are not active on this website.

If I introduce these services in the future, I will update this notice in advance and, where required by law, obtain consent before loading non-essential cookies or similar technologies. Analytics and advertising tools must not load before the required consent has been obtained.`,
        replace: `This website uses Google Analytics 4, but only if you explicitly enable the Analytics category in your cookie preferences. Until you do, Google Analytics is not loaded and the website sends it no data.

If you enable it, Google Analytics uses pseudonymous identifiers stored in cookies to record which pages you view (the page address without query parameters, and the page title). Google may also process technical information such as browser and device information and an approximate location derived from your IP address. I use this to understand which content is useful and how to improve the site.

The lawful basis is your consent. The website always tells Google that advertising-related consent is denied. You can change or withdraw your choice at any time using the "Cookie Preferences" link at the bottom of the page; further collection then stops, and the website removes the Google Analytics cookies where technically possible. Withdrawal does not affect data already sent.

Google may process this information outside the UK and the European Economic Area, including in the United States. Google Analytics keeps event data for 2 months and user-level data for 14 months; the retention period for a visitor restarts whenever a new event is received from them. Google's Privacy Policy: https://policies.google.com/privacy

Google Ads tracking tags and Google AdSense are not active on this website. If I introduce them in the future, I will update this notice first and ask for consent.`,
      },
    ],
    cookies: [
      {
        find: 'The website may use technologies that are necessary to operate and secure it. Google Analytics, Google Ads tracking tags and Google AdSense are not active as of the date of this notice.',
        replace:
          'The website uses technologies that are necessary to operate it (see section 3). Google Analytics only loads if you enable it in your cookie preferences (see section 5). Google Ads tracking tags and Google AdSense are not active as of the date of this notice.',
      },
      {
        find: `Google Analytics, Google Ads tracking tags and Google AdSense are not currently active.

Before any of these services are enabled, this notice must be updated to identify the actual technologies, purposes, providers and retention periods. Non-essential analytics or advertising technologies must only load after the required consent has been obtained, unless a specific configuration clearly falls within a legal exemption.`,
        replace: `Google Analytics 4 only loads after you enable the Analytics category in your cookie preferences. Before that, the website loads no Google script and sends no data to Google Analytics. The website always tells Google that advertising-related consent is denied.

Once enabled, Google Analytics may set the cookies below. Durations are as documented by Google: https://support.google.com/analytics/answer/11397207

${gaCookiesEn}

If you later switch Analytics off, the website stops further collection and removes these cookies where technically possible.

Google Ads tracking tags and Google AdSense are not currently active. Before either is introduced, this notice will be updated with the actual technologies, purposes, providers and retention periods.`,
      },
      {
        find: 'If the website introduces analytics or advertising technologies in the future, I will provide a consent interface that allows you to accept or reject non-essential categories and change your choice later.',
        replace:
          'You choose whether to allow non-essential categories (currently: Analytics) in the banner shown on your first visit, and you can change or withdraw that choice at any time using the "Cookie Preferences" link at the bottom of the page.',
      },
    ],
  },
}

/** The text of a legal page as it applies to the current configuration. */
export function legalBody(slug: LegalSlug, locale: Locale, analytics: boolean): string {
  let body = legalDocs[slug][locale].body
  const swaps = [
    ...(always[locale][slug]?.(analytics) ?? []),
    ...(analytics ? (withAnalytics[locale][slug] ?? []) : []),
  ]
  for (const { find, replace } of swaps) {
    if (body.split(find).length !== 2)
      throw new Error(`Legal text changed: cannot find "${find.slice(0, 60)}…"`)
    body = body.replace(find, () => replace)
  }
  return body
}
