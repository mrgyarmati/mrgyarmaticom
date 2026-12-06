# Mr. Gyarmati — Brand Guide

One page to keep every channel (website, YouTube, itch.io, GitHub, social covers, thumbnails) looking and reading the same.
Source artwork lives in `E:\SortIt\MrGyarmati`.

---

## 1. The name

| Use | Write it as | Where |
| --- | --- | --- |
| **Brand name** (in sentences, titles, metadata) | **Mr. Gyarmati** | Site name, page titles, video descriptions, bios, alt text, "About" copy |
| **Wordmark** (the logo text only) | **MR. GYARMATI** | Logo lockups, banners, thumbnails, merch — always set in Rajdhani Bold, all caps |
| **Handle / URL** | **mrgyarmati** | `mrgyarmati.com`, `github.com/mrgyarmati`, `mrgyarmati.itch.io`, file and folder names |
| **Person** | Peter Gyarmati | Author byline, legal / imprint, `authorName` |

Rules:

- Always **"Mr." with a full stop**, a single space, and a capital **G**: `Mr. Gyarmati`.
- The uppercase wordmark keeps the full stop too: `MR. GYARMATI`, never `MR GYARMATI`.
- The handle is **lowercase, no dot, no space**: `mrgyarmati`. The one fixed exception is YouTube, **`@mr.gyarmati`** (`@mrgyarmati` is taken). Keep it: it reads as the brand name, and the channel's display name is still `Mr. Gyarmati`. If another platform has `mrgyarmati` taken too, use `mr.gyarmati` there as the fallback, never a third variant.
- The domain is an address, not the name: write `mrgyarmati.com` only where a URL is meant.

Never use:

| ✗ Wrong | ✓ Right |
| --- | --- |
| mr gyarmati · mr. gyarmati | Mr. Gyarmati |
| Mr Gyarmati · MR GYARMATI | Mr. Gyarmati · MR. GYARMATI |
| MrGyarmati · Mr.Gyarmati | Mr. Gyarmati (or `mrgyarmati` as a handle) |
| Mr. Gyarmat · MrGzarmati | Mr. Gyarmati |
| mrgyarmati.com (as a name) | Mr. Gyarmati |

---

## 2. Logo and mascot

**Primary mascot:** the bearded developer in the blue hoodie with the laptop (`MrGyarmati Mascot v2.png`). It is already the avatar on the website, the YouTube banner and the profile image, so it is the one to keep.

| Asset | Use |
| --- | --- |
| Mascot on red, cream ring behind the head | Avatar / profile picture everywhere (YouTube, GitHub, itch.io, Discord, social) |
| Mascot + `MR. GYARMATI` wordmark | Banners, covers, video end cards, merch |
| Mascot without background | On cream or dark-navy backgrounds |

Retire: the headphones + controller + screwdriver "Gamer Logo" and the mood-board palette (darker brick red `#CA4132`, Orbitron font). They are a different character and colour scheme; using both makes the channels look like two brands.

Clear space: keep at least the height of the "M" in the wordmark free on every side. Minimum avatar size: 32 px.

---

## 3. Colours

Taken from `MrGyarmati Mascot v2.png` and the YouTube banner.

| Name             | Hex       | Role                                                                             |
| ---------------- | --------- | -------------------------------------------------------------------------------- |
| **Gyarmati Red** | `#E63946` | Primary brand colour: banner backgrounds, avatar background, buttons, highlights |
| **Deep Navy**    | `#031D2B` | Outlines, dark backgrounds, text on cream                                        |
| **Hoodie Blue**  | `#13506D` | Secondary colour: panels, secondary buttons, illustrations                       |
| **Cream**        | `#FAE3B0` | Light surfaces, the ring behind the mascot, text on navy                         |
| **Off-white**    | `#F1FAEE` | Text on red (wordmark on the YouTube banner)                                     |
| **Skin**         | `#FFAF73` | Illustration only, never for UI or text                                          |

Pairings that read well: Off-white or Cream on Red · Cream on Navy · Navy on Cream. Avoid Red text on Navy at small sizes (low contrast).

Website: the site keeps its own light/dark UI tokens in `src/app/(frontend)/globals.css`; its accent (`#d93540` light / `#ea4650` dark) is tuned for text contrast and should stay within that red family.

---

## 4. Typography

| Role | Font | Notes |
| --- | --- | --- |
| Wordmark, headlines, thumbnail titles | **Rajdhani** Bold (700), uppercase | Already used on the YouTube banner; files in `E:\SortIt\MrGyarmati\Fonts` |
| Body, descriptions, UI | **Inter** Regular / Medium | |
| Code | **JetBrains Mono** | Website code blocks only |

Rajdhani and Inter cover Hungarian accents (á é í ó ö ő ú ü ű).

---

## 5. Voice and tagline

- Hungarian first, English second (the site is `/` = HU, `/en` = EN).
- Channel line (HU): **"Unreal Engine és játékfejlesztés, magyarul, érthetően."**
- Site tagline (EN): **"games, built in public"**
- Tone: friendly, practical, a developer explaining to a fellow developer.

---

## 6. File naming

`mrgyarmati-<asset>-<variant>.<ext>`, lowercase with hyphens, e.g.
`mrgyarmati-avatar-512.png`, `mrgyarmati-youtube-banner.png`, `mrgyarmati-mascot-transparent.png`.

---

## 7. Open items (to fix outside the code)

- [ ] **YouTube banner** (`YouTube Banner.afdesign`): the wordmark says `MR GYARMATI` — add the full stop → `MR. GYARMATI`.
- [ ] **Channel / profile display names** on YouTube, itch.io, GitHub, X, Facebook: set to `Mr. Gyarmati` (itch.io currently shows `Mr Gyarmati`).
- [ ] **itch.io profile theme**: apply the settings in section 8.
- [ ] Rename source files with typos/old names: `MrGzarmati Mascot.afdesign`, and move the retired Gamer Logo and mood board into an `_archive` folder.
- [ ] Website CMS: in `/admin` → Site Settings, set **Site name** to `Mr. Gyarmati` (the seed and defaults now use it, but an existing database keeps its old value).

---

## 8. Platform setups

### itch.io profile (`mrgyarmati.itch.io`)

Files: `E:\SortIt\MrGyarmati\itch\` — `mrgyarmati-itch-header.png` (960 × 240) and `mrgyarmati-itch-header@2x.png` (1920 × 480, sharper on high-DPI screens). Edit `header.html` there and re-render to change the text.

1. **Settings → Profile**: Display name `Mr. Gyarmati`; avatar `MrGyarmati Profile Image.png`.
2. On your profile page, click **Edit theme**:

| Setting       | Value                                                                           | Why                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Header image  | `mrgyarmati-itch-header@2x.png` (use the 960 px one if itch shows it too large) | Red brand banner with wordmark and mascot                                                                               |
| Background    | `#031D2B` Deep Navy                                                             | Game covers stand out on dark                                                                                           |
| Text          | `#F1FAEE` Off-white                                                             |                                                                                                                         |
| Links         | `#FF8A93`                                                                       | Brand red lightened for contrast on navy (same as the website's dark theme); `#E63946` is too dark there for small text |
| Borders       | `#13506D` Hoodie Blue                                                           |                                                                                                                         |
| Font          | Rajdhani if itch offers it, otherwise keep Lato                                 |                                                                                                                         |
| Corner radius | 4 px                                                                            | Matches the website cards                                                                                               |

3. **Game pages** (Edit theme on a game page): brand frame outside, a dark content column so the dark screenshots and trailer blend in.

| Setting | Value | Why |
| --- | --- | --- |
| BG | `#031D2B` Deep Navy | Brand frame, same as the profile |
| BG 2 | `#0B2A3C` | Content column: a step lighter than the frame, dark enough for game screenshots |
| BG2 Alpha | 100 % (lower to ~90 % only if you add a background image) | |
| Text | `#F1FAEE` Off-white | |
| Link | `#FF8A93` | Same link colour everywhere |
| Headers | `#FAE3B0` Cream | Titles pop without fighting the red buttons |
| Buttons | `#E63946` Gyarmati Red | Download / Buy is the one red thing on the page |
| Font | Rajdhani for headers; body Inter if listed, else Lato | Rajdhani is hard to read in long paragraphs |
| Size | Medium (Large only if the body font stays Rajdhani) | |
| Screenshots | Auto (right column) | |
| Banner | The game's own logo/key art, 960 px wide | The game keeps its identity; the frame keeps yours |
| Background | Empty, or a darkened, blurred screenshot | |
