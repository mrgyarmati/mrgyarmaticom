# mrgyarmati.com — Website Development Plan

Nov 10, 2026 · @Peter Gyarmati

## Overview

Build mrgyarmati.com as one TypeScript app: a Next.js 16 front end with Payload CMS 3 running inside it, PostgreSQL for content, and object storage for images and videos. You write posts in a web admin panel at /admin, hit Publish, and the post is live within seconds — no redeploy.

**Goals**

- A fast, good-looking home for your game development work: devlogs, tutorials, postmortems and project pages
- Writing a post feels like using a CMS, not editing code: rich text, code blocks, image galleries, embedded gameplay video
- Strong SEO and sharing previews, so posts get found and look good on social media and Discord
- Cheap to run: about £0–£25 a month at launch, plus the domain

**Audience**: other game developers, players following your projects, and potential employers or collaborators.

**Assumptions**: you are the only author at launch, you are comfortable with JavaScript/TypeScript, and the domain mrgyarmati.com is (or will be) registered to you.

## Recommended tech stack

Use Next.js 16 + Payload CMS 3 + PostgreSQL: one codebase, one language (TypeScript), and the CMS admin panel ships inside your website instead of being a separate service. Payload 3 installs directly into a Next.js app ([Payload v3](https://payloadcms.com/v3)), and Next.js 16 (October 2025) made Turbopack the default bundler and added explicit caching with Cache Components ([Next.js 16](https://nextjs.org/blog/next-16)).

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | One language front to back; Payload generates types from your content schema |
| Frontend framework | [Next.js 16](https://nextjs.org/blog/next-16) (App Router, React 19.2) | Server-rendered and static pages, image optimisation, best-in-class SEO tooling |
| CMS / backend | [Payload CMS 3](https://payloadcms.com/v3) | Open source, self-hosted, runs inside Next.js; admin UI, auth, REST + GraphQL APIs, drafts and versions built in |
| Database | PostgreSQL via [Neon](https://neon.com/faqs/free-plan-limits-and-quotas) | Serverless Postgres with a permanent free tier and database branching for previews |
| Media storage | [Cloudflare R2](https://developers.cloudflare.com/r2/pricing) | S3-compatible, free egress — matters for screenshots, GIFs and gameplay clips |
| Styling | Tailwind CSS v4 + shadcn/ui | Fast to build a custom look; accessible components you own |
| Rich text | Payload Lexical editor | Headings, code blocks, embeds and custom blocks in posts |
| Code highlighting | Shiki | Accurate highlighting for C#, C++, GDScript, HLSL/GLSL |
| Hosting | Vercel (or a VPS — see Publishing) | Git-push deploys, global CDN, automatic HTTPS |
| Analytics | Plausible or Umami | Privacy-friendly, no cookie banner needed |
| Tooling | pnpm, ESLint, Prettier, Vitest, Playwright, GitHub Actions | Standard, well-documented, free |

**Lighter alternative**: if you'd rather write posts as Markdown files in Git than in a web admin, use [Astro 6](https://astro.build/blog/astro-6) with MDX content collections and deploy as a static site. It's simpler and nearly free to host, but you lose the admin panel, drafts and scheduling — so it fits less well with "a CMS-like system".

## Architecture

&#91;embedded content: architecture · 1 app on Vercel, 2 external services\]

Readers and the admin panel hit the same Next.js app; Payload stores content in Neon, uploads media to R2, and R2 serves images and clips directly to readers.

## CMS & blog design

Model the blog as seven Payload collections plus two globals; posts are built from reusable content blocks so a devlog can mix prose, code, GIFs and gameplay video without any HTML.

| Collection | Key fields | Notes |
| --- | --- | --- |
| Posts | title, slug, excerpt, cover image, content (blocks), category, tags, series + part number, related project, status, publishedAt, SEO group | Drafts, autosave, version history and scheduled publishing switched on |
| Categories | name, slug, description | Devlog, Tutorial, Postmortem, Tech Art, News |
| Tags | name, slug | Engines (Unity, Unreal, Godot), languages (C#, C++, GDScript), topics (shaders, AI, procedural generation) |
| Series | title, slug, description, cover | Groups multi-part devlogs; posts show "Part 3 of 8" with previous/next links |
| Projects | title, slug, status, platforms, engine, trailer, screenshots, store links (Steam, itch.io), linked posts | Your game portfolio; each project page lists its devlogs automatically |
| Media | file, alt text, caption, focal point | Auto-resized to WebP/AVIF; stored in R2 |
| Users | name, avatar, bio, socials, role | Admin and author roles; ready for guest writers later |

Globals: **Site settings** (site name, default SEO image, social links, analytics ID) and **Navigation** (header and footer menus).

**Content blocks for posts**

- **Code** — language picker, filename, line highlighting, copy button (Shiki)
- **Media gallery** — screenshots and GIFs with captions and a lightbox
- **Video** — YouTube embed or a self-hosted MP4/WebM clip that autoplays muted and loops
- **Before / after slider** — compare shader, lighting or art passes
- **Callout** — tip, warning or "engine version" note
- **Download / play** — link a build, an itch.io widget or a GitHub repo
- **Embed** — Shadertoy, CodePen or a WebGL/WebGPU build in an iframe

**Publishing workflow**

1. Write in the admin panel at /admin; autosave keeps drafts safe.
2. Use Live Preview to see the post exactly as it will look on the site.
3. Publish now, or set publishedAt for a scheduled release (e.g. to match a game update).
4. An afterChange hook calls Next.js revalidation, so the post, home page, tag pages, RSS feed and sitemap update in seconds without a redeploy.

## Site structure & features

Launch with eight page types; everything except /admin is public and server-rendered for speed and SEO.

| Route | Page | Content |
| --- | --- | --- |
| / | Home | Intro, featured project, latest posts, newsletter signup |
| /blog | Blog index | Paginated posts with category and tag filters |
| /blog/\[slug\] | Post | Article, table of contents, reading time, series navigation, related posts, comments |
| /blog/category/\[slug\], /blog/tag/\[slug\] | Archives | Filtered post lists |
| /series/\[slug\] | Series | All parts of a devlog in order |
| /projects, /projects/\[slug\] | Portfolio | Game pages with trailer, screenshots, store links and devlogs |
| /about | About | Bio, skills, CV download, contact links |
| /admin | CMS | Payload admin panel (login required) |

**Must-have at launch**

- **SEO**: per-post meta title and description, canonical URLs, JSON-LD (BlogPosting, Person), sitemap.xml and robots.txt
- **Social previews**: auto-generated Open Graph images (title + cover art) via next/og, so links look good on X, Bluesky, Reddit and Discord
- **RSS / Atom feed** at /rss.xml — many game devs follow blogs by RSS
- **Dark mode** with a toggle (respects the system setting)
- **Performance**: next/image with AVIF/WebP, lazy-loaded video, Lighthouse score target of 95+
- **Accessibility**: alt text required on media, keyboard navigation, sufficient contrast

**Add after launch**

- **Search**: Payload's search plugin to start; Algolia or Meilisearch if the archive grows
- **Comments**: Giscus (GitHub Discussions, free, no ads)
- **Newsletter**: Buttondown or Resend — email subscribers when a post goes live
- **Analytics**: Plausible (paid) or self-hosted Umami (free)

## Development roadmap

&#91;embedded content: roadmap · 6 phases, 3 gates\]

Durations assume evenings and weekends; deploying in week one means each later phase ships to a live URL, so launch is a DNS switch rather than a big-bang release.

## Publishing the website

Push the code to GitHub, connect the repo to Vercel, point mrgyarmati.com's DNS at Vercel, and every merge to `main` deploys automatically with free HTTPS. Blog posts never need a deploy — they go live from the CMS.

**Hosting options**

| Option | Monthly cost | Effort | Best when |
| --- | --- | --- | --- |
| [Vercel Hobby](https://vercel.com/platforms/pricing) | $0 | Lowest | Personal, non-commercial site (your blog at launch) |
| [Vercel Pro](https://vercel.com/docs/plans/pro) | $20, includes $20 usage credit | Lowest | You add ads, sponsorships, or sell games/assets through the site |
| VPS (e.g. Hetzner) + Coolify + Docker | about €5–10 (approximate) | Medium: you patch the server and manage backups | You want full control and a fixed bill |

Vercel's Hobby plan is for personal, non-commercial use only; Pro allows commercial use ([Vercel pricing](https://vercel.com/platforms/pricing)). Start on Hobby and upgrade the day the site earns money.

**Step by step**

1. **Domain** — register mrgyarmati.com if you haven't (Cloudflare Registrar sells at cost; Porkbun and Namecheap also work). Keep DNS at Cloudflare for free email routing and DNS management.
2. **Repository** — create a private GitHub repo and push the project from `npx create-payload-app` (website template).
3. **Database** — create a Neon project in an EU region near London; copy the pooled connection string as `DATABASE_URL`. The free plan gives 100 CU-hours of compute and 1 GB of storage per project, plenty for a blog ([Neon free plan](https://neon.com/faqs/free-plan-limits-and-quotas)).
4. **Media storage** — create an R2 bucket and an API token, add Payload's S3 storage adapter, and serve files from `media.mrgyarmati.com`. R2's free tier covers 10 GB of storage each month and egress is free ([R2 pricing](https://developers.cloudflare.com/r2/pricing)).
5. **Deploy** — in Vercel, import the GitHub repo and add environment variables: `DATABASE_URL`, `PAYLOAD_SECRET`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT`, `NEXT_PUBLIC_SERVER_URL=https://mrgyarmati.com`. Set the build command to run `payload migrate` before `next build`, and pick a function region near your database.
6. **Connect the domain** — add `mrgyarmati.com` and `www.mrgyarmati.com` in Vercel → Domains, then create the A and CNAME records Vercel shows you in Cloudflare DNS (set them to DNS only, grey cloud). Redirect `www` to the apex.
7. **HTTPS** — Vercel issues and renews the SSL certificate automatically once DNS resolves.
8. **Create your admin user** at `https://mrgyarmati.com/admin`, then lock down sign-ups.
9. **Email** — Cloudflare Email Routing forwards `hello@mrgyarmati.com` to your inbox for free; use Resend for Payload's password-reset emails.
10. **Search engines** — verify the domain in Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml`.

**CI/CD**

- Every pull request: GitHub Actions runs lint, type-check and tests; Vercel builds a preview URL (optionally with its own Neon database branch).
- Merge to `main`: Vercel builds and deploys to production; a failed build never replaces the live site.
- Rollback: one click on a previous deployment in Vercel.

**Go-live checklist**

- [ ] Domain resolves and HTTPS padlock shows on apex and www
- [ ] Admin login works; public sign-up disabled
- [ ] Uploading an image lands it in R2 and it renders on a post
- [ ] Publishing a post shows it on the site within a minute
- [ ] Sitemap, RSS feed and robots.txt reachable
- [ ] Open Graph preview checked in Discord and on X
- [ ] Lighthouse 95+ on home and a post page (mobile)
- [ ] Analytics recording visits
- [ ] Nightly database backup job running

## Costs, maintenance & next steps

Expect about £10–15 a year for the domain and £0 a month to run the site at launch; a realistic ceiling once it grows is roughly £25 a month.

| Item | At launch | If it grows |
| --- | --- | --- |
| Domain (.com) | about £10–15/year (approximate) | same |
| Hosting — Vercel | $0 (Hobby) | $20/month (Pro) |
| Database — Neon | $0 (Free) | usage-based, from $0.106 per CU-hour ([Neon](https://neon.com/faqs/managed-postgres-databases-free-tier)) |
| Media — Cloudflare R2 | $0 up to 10 GB | $0.015 per GB-month, egress free |
| Analytics | $0 (self-hosted Umami) | Plausible paid plan |
| Email — Cloudflare Routing + Resend | $0 | Resend paid tier for a large newsletter |

**Ongoing maintenance (about 1–2 hours a month)**

- Turn on Renovate or Dependabot and merge Next.js and Payload updates monthly; security fixes the same week. Next.js 16.2.6 alone patched 13 security advisories in May 2026 ([MakerKit](https://makerkit.dev/blog/tutorials/nextjs-16)).
- Nightly `pg_dump` from a GitHub Action into a private R2 bucket; test a restore once a quarter.
- Watch Vercel and Neon usage dashboards so you upgrade before hitting a free-tier cap.
- Review Search Console monthly for crawl errors and which posts bring traffic.

**Next steps this week**

- [ ] Confirm mrgyarmati.com is registered to you (or register it)
- [ ] Pick 2–3 sites you like the look of as design references
- [ ] Scaffold the project with `npx create-payload-app` and push it to GitHub
- [ ] Draft your first three posts so launch day has content

**Sources**: [Next.js 16](https://nextjs.org/blog/next-16) · [Payload v3](https://payloadcms.com/v3) · [Astro 6](https://astro.build/blog/astro-6) · [Neon free plan](https://neon.com/faqs/free-plan-limits-and-quotas) · [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing) · [Vercel pricing](https://vercel.com/platforms/pricing) · [Vercel Pro plan](https://vercel.com/docs/plans/pro) · [MakerKit: Next.js 16](https://makerkit.dev/blog/tutorials/nextjs-16)
