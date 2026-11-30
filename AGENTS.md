# AGENTS.md

Single source of truth for AI agents working in this repo. Read this before changing code, and update it when you change structure or conventions.

## What this is

A personal portfolio site with a built-in blog CMS.

- **Next.js 16 App Router**, React 19, TypeScript (strict), Tailwind CSS v4.
- **GSAP + ScrollTrigger** for nearly all homepage motion.
- **MongoDB via Mongoose** stores blog posts. There is no other database.
- **Package manager: yarn** (`yarn.lock`). Scripts: `dev`, `build`, `start`, `lint`. There are no tests; `npx tsc --noEmit`, `yarn lint` and `yarn build` must all pass.
- Path alias: `@/*` → `src/*`.

## Environment

See `.env.example`.

| Var | Used by | Notes |
|---|---|---|
| `MONGODB_URI` | `src/lib/db/connect.ts` | Throws **at import time** if missing, so the blog pages, the blog OG image and `sitemap.ts` need it, at build time too. |
| `BLOG_API_KEY` | `src/features/admin/apiAuth.ts` | Shared secret for every `/api/blog*` route and the `/admin` UI. Returns 503 if unset. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | `src/app/api/contact/route.ts` | The contact form sends messages to a Telegram chat. |

## Single sources of truth (`src/config/`)

| File | Owns |
|---|---|
| `config/site.ts` | `SITE` (url, domain, name, author, email, Twitter handle), `SOCIAL` URLs, `SOCIAL_LINKS` (icon list), `ANALYTICS` IDs, and `absoluteUrl(path)`. **Never hardcode the site URL, name, email or social links.** |
| `config/theme.ts` | `palette`: **every colour in the app**. `themeCss` generates the CSS variables (`--kebab-name`, `--kebab-name-rgb`), which the root layout injects. `rgba(name, alpha)` builds literal rgba strings for places without CSS variables. |
| `config/navigation.ts` | `NAV_LINKS` homepage section links, shared by the header, floating nav and footer. |

### Colour rules

- In className or style use `var(--teal)`, `bg-[var(--ink)]`, `rgba(var(--teal-rgb), 0.2)`.
- Use `palette.x` only where CSS variables can't work: OG/icon images (`ImageResponse`), the manifest, viewport `themeColor`, and hex-alpha concatenation such as `${palette.pacificBlue}44`.
- Need a new colour? Add it to `palette`. Don't write hex/rgb literals anywhere else (white/black rgba are fine).
- The palette has two groups: **portfolio** (homepage: `frozenWater`, `pacificBlue`, `yaleBlue`, `paleSky`, `freshSky`, …) and **editorial** (blog + admin: `teal`, `ink*`, `slate*`, `rule*`, `mist`, `paper`, …).

## Directory map

```
src/
  app/                        Routes only (App Router) — thin; compose features/components
    layout.tsx                <html>: metadata, fonts, theme tokens, <AnalyticsScripts/>, site JSON-LD
    page.tsx                  Home → <ClientApp/>
    blog/page.tsx             Blog index (server, ISR 300s)
    blog/[slug]/page.tsx      Blog post (server, ISR 300s, SSG params from DB) + OG image
    blog/blog.css             Blog-only styles (drop-cap, fonts)
    projects/[slug]/page.tsx  Project detail (data from data/projects.ts) + OG image
    projects/project.css      Project page entrance animations
    admin/page.tsx            Blog CMS shell (client); logic lives in features/admin
    api/blog/**               Admin JSON API (API-key protected)
    api/contact/route.ts      Contact form → Telegram
    llms.txt/, llms-full.txt/, index.md/  Generated markdown for AI crawlers (route handlers, lib/seo/llms.ts)
    sitemap.ts, manifest.ts, icon.tsx, apple-icon.tsx, opengraph-image.tsx, globals.css
  proxy.ts                    (Next 16 "proxy", formerly middleware) Markdown negotiation + agent headers
  ClientApp.tsx               Homepage composition ("use client")
  config/                     site / theme / navigation (see above)
  data/                       Static content + its types: services.ts, faq.ts, projects.ts (Project), reasons.ts, about.ts (stats), announcement.ts
  sections/                   One file per homepage section (XxxSection)
  components/
    layout/                   Header, FloatingNav
    hero/ about/ projects/ why-work-with-me/ footer/   Pieces used by one homepage section
    ui/                       Reusable primitives (animated headings, loader, marquee, SocialIcon…)
    seo/JsonLd.tsx            Renders one JSON-LD <script>
  features/                   Self-contained domains (logic + their components)
    blog/                     types, Mongoose model, db queries, YAML parser, inline markdown, components/
    admin/                    CMS: components/, hooks/, types, constants (LLM prompts), styles, apiAuth
    analytics/                track.ts, mixpanel.ts, useTrackViewItem, components/ (scripts, trackers)
    projects/components/      Project detail page pieces
    contact/agentTool.ts      WebMCP tool registration for the contact form
    announcement/             getAnnouncement (pinned → latest post → none)
  lib/                        Framework-level helpers: gsap, db/connect, seo/jsonLd, scrollToSection
  hooks/                      Generic hooks: useHydrationSafeMediaQuery, useScramble, usePopIn
  types/global.d.ts           Global type augmentations (currently none)
public/                       Images used by the site, fonts, robots.txt (llms files are generated routes)
```

**Where new code goes:** a route goes in `app/` (keep it thin). Domain logic and its UI go in `features/<domain>/`. A homepage section goes in `sections/`, and its private parts in `components/<section>/`. Shared visual primitives go in `components/ui/`. Static content goes in `data/`. Site-wide constants go in `config/`.

## Code conventions

- **Imports:** use the `@/…` alias for anything outside the current folder; `./x` only for the same folder. Never `../`.
- **Exports:** named exports everywhere (`export function Foo`). Default exports only in Next.js special files (`page`, `layout`, `route`, `opengraph-image`, `icon`, `sitemap`, `manifest`). The export name matches the file name.
- **Client components:** any file using hooks, event handlers or GSAP starts with `"use client"`.
- **GSAP:** always `import { gsap, ScrollTrigger } from "@/lib/gsap"` (registers ScrollTrigger once). Clean up with `gsap.context()` / `ctx.revert()` or kill tweens on unmount.
- **Responsive JS:** use `useHydrationSafeMediaQuery` (returns `false` until mounted), not `react-responsive` directly.
- **Naming:** components are PascalCase files, other modules camelCase, folders kebab-case.
- **No docs or notes files**; update this file instead.

## Homepage

`app/page.tsx` (server, ISR `revalidate = 300`) loads the announcement, then renders `ClientApp.tsx`. Order:

`Loader` → `FloatingNav` → `Header` → `HeroSection` → `AnnouncementTape` → `AboutMeSection` (#about) → `CTASection` (#contact) → `ContactFormSection` (#contact-form) → `ProjectsSection` (#projects) → `WhyWorkWithMeSection` (#why) → `FaqSection` (#faq) → `FooterSection` (#footer-cta).

- Below-the-fold sections load via `next/dynamic(() => import(...).then(m => m.X))`, with SSR still on.
- Navigation scrolls to section ids with `scrollToSection()`. No hash URLs.
- Fonts: Google Fonts (Bebas Neue, Lora, SN Pro) linked in `layout.tsx`. The hand-lettered display font (`public/fonts/american.ttf`) is the body default; use the `sn-pro` class for readable paragraphs and Bebas Neue for small labels.
- **Hero and "why work with me" are the reference look.** Leave their UI alone unless asked. The "why" rocket (`PathRocketAnimation`) is desktop-only. One scrubbed timeline (`start: "top 38%"`, `end: "bottom 30%"`) drives both the rocket and the masked dotted trail behind it.

### Announcement tape (blog news)

- `AnnouncementTape` is a crossed, tilted "caution tape" laid over the hero/About seam. It peeks in at the bottom of the first screen. The headline scrolls (marquee) and the tape links to the post.
- Content comes from `features/announcement/getAnnouncement.ts`:
  - `data/announcement.ts` → `PINNED_ANNOUNCEMENT`, if set (custom kicker/title/href/cta);
  - otherwise the newest active blog post (`getLatestPost`);
  - otherwise nothing renders. Set `SHOW_ANNOUNCEMENT = false` to hide it entirely.
- It never throws: a DB failure just hides the tape. Clicks are tracked with `trackAnnouncementClick`.

### Funky UI kit (use it for any new homepage UI)

- **CSS classes** (`app/globals.css`):
  - `.sticker`: bold card, 2.5px yale-blue border, hard offset shadow, tilt via the `--tilt` CSS variable. Add `.sticker-hover` to straighten and lift on hover, or `.sticker-dark` for dark cards.
  - `.chunky-btn` + `--light` / `--dark` / `--on-dark`: 3D push buttons.
  - `.eyebrow`: label pill. `.field`: form inputs.
  - Animations: `.anim-marquee` (set `--marquee-duration`), `.anim-spin-slow`, `.anim-bob`, `.anim-blink`, `.anim-wiggle`. All are disabled under `prefers-reduced-motion`.
- **`components/ui/SectionTitle`**: every section heading (eyebrow "NN · Label" + lead + two-tone highlight with a self-drawing squiggle). Sections are numbered 01–05 in page order; keep that sequence.
- **`hooks/usePopIn(ref)`**: scroll-triggered pop-in for children marked `data-pop`.
  - Put `data-pop` on a **wrapper**, never on the `.sticker` itself: GSAP's inline transform would wipe out the CSS tilt and hover.
  - Likewise animate a wrapper, not a tilted card.
- **`components/ui/SpinBadge`**: rotating circular text badge.
- Section composition parts live in `components/<section>/` (e.g. `about/CrewBadge`, `projects/ProjectCard`, `footer/SocialButton`).
- **Copy tone:** bold and playful, but keep the SEO keywords: full-stack developer, web, mobile, backend, AI, automation, startups, project names, "freelance & full-time".

## Blog system (`features/blog`)

### Data model

Each post is one MongoDB document, model `YamlBlogPost` (`models.ts`, type `YamlBlogPost` in `types.ts`):

- `slug` (unique), `yaml` (English body), optional `yamlHindi` / `yamlHinglish` (same schema).
- `seriesSlug`, `seriesDescription`: posts sharing a `seriesSlug` form a series.
- `active`: publish flag. Public queries only return active posts; hidden posts exist only in the admin.
- Metadata is stored **outside** the YAML (`BlogMetadata`): `tags` ("A · B" separated), `readTime`, `date` (free text shown as written, e.g. "June 2025"), `category`, `seoTitle`, `seoDescription`, `ogImage`.
- `createdAt` / `updatedAt` come from timestamps. Parsed posts expose them as ISO `publishedAt` / `updatedAt`, which drive ordering, JSON-LD, Open Graph and the sitemap.

Uploaded images are a second model, `BlogImage` (bytes in MongoDB, ≤ 5 MB, type verified by file signature). Uploads return `/api/blog/images/<id>`, which is publicly served with an immutable cache header. This works on any host. **Never write uploads to `public/`**: Next.js only serves files that existed at build time.

Shared literal types live in `types.ts`: `BlogCategory` (+ `BLOG_CATEGORIES`, which the API validates against), `BlogLanguage`, `ImageAspect`, `ImagePlacement` and `CalloutStyle`. Reuse them; don't retype the unions.

### YAML schema

Parsed **and validated** by `parseBlogYaml()` (`parseYaml.ts`). It throws `BlogYamlError` with an author-readable message:

```yaml
BLOG_TITLE: string        # required
KICKER, SUBTITLE, CLOSING_QUOTE: string   # optional (SUBTITLE is the search description)
SIDEBAR_TOC: [{ NUM, TITLE }]             # optional — see below
SECTIONS:                 # required, at least one
  - SECTION:
      NUM: "I"            # roman numeral (numbers are accepted)
      TITLE: string
      DROP_CAP: bool      # first section only
      CONTENT: |          # paragraphs separated by blank lines; inline **bold** *italic* `code` [link](url)
      COMPONENTS: [ IMAGE | STAT_STRIP | GRID | CALLOUT | PULL_QUOTE ]
```

- Components may be flat (`{type: IMAGE, ...}`) or nested (`{IMAGE: {...}}`). The parser normalises both forms, fills defaults, coerces scalars to text and drops unknown or empty entries.
- **Contents menu:** it links to sections by position, so `SIDEBAR_TOC` is only used when it has exactly one entry per section. Otherwise it is derived from the section NUM/TITLE.
- **Images:** an IMAGE without a real `SRC` (empty or a "placeholder" URL; see `hasRealImageSrc`) is treated as unfinished. It is stripped server-side from public posts (`toPublicPost` in `db.ts`) and never rendered. Figures are numbered across the whole post.
- **Warnings:** `getPostWarnings()` lists non-blocking problems (unfinished images, empty sections, missing subtitle). The validate API returns them and the editor shows them.
- **Inline markdown:** `inlineMarkdown.ts` **escapes HTML first**, keeps code spans literal and only allows http(s)/mailto/relative/#anchor links. It is applied to paragraphs, callouts, pull quotes and grid bodies. Keep it the only path for injecting post text as HTML.
- The authoring spec and LLM prompt is `SCHEMA_PROMPT` in `features/admin/constants.ts`. When you change the schema, update the types, the parser, the renderer components, the admin `YamlPreview` and that prompt together.

### Query layer (`db.ts`)

This is the only place that touches the post model.

- **Public:**
  - `getPostBySlug`: wrapped in React `cache()` and returns the public version of the post.
  - `getPostSlugs`, `getSitemapPosts`, `getLatestPost`.
  - `getPostsCatalog`, `getPostsBySeriesSlug`: these return **summaries** (no section bodies), so list pages never ship full posts to the browser.
- **Admin:** `listPostsForAdmin`, `upsertPost`, `togglePostActive`, `getRawPost`, `toAdminPost`, `listSeriesSummaries`.
- `upsertPost(originalSlug, slug, input)`:
  - creates when `originalSlug` is unset, otherwise updates and renames;
  - throws `SlugConflictError` rather than overwriting another post;
  - in `input`, `undefined` = leave the field, `""` = clear it.
- `POST_FIELD_LIST` is the one list of fields to select.
- `docToPost` returns `null` on a YAML parse failure, so broken posts are skipped. A broken translation is dropped on its own (`parseOptional`).
- `buildCatalog` groups posts by **series → category → standalone**. A post in a series does not appear in its category group. Series posts are ordered oldest-first (reading order); everything else is newest-first.

### Public rendering

- `app/blog/layout.tsx` imports `blog.css` (editorial fonts + drop cap) for every blog page.
- `/blog` → `BlogIndexContent` (category tabs + series groups). It has a canonical URL and Open Graph metadata.
- `/blog/[slug]` → `BlogPage` (client).
  - **Language:** the reader's choice is remembered in `localStorage`, so `LanguageModal` only opens for first-time readers of translated posts. `HeaderLangSwitcher` switches later, and the content wrapper gets the matching `lang` attribute.
  - **SEO:** the page emits Article JSON-LD (ISO dates). `opengraph-image.tsx` renders the admin's custom `ogImage` when set, otherwise a generated card.
- **Caching:** ISR `revalidate = 300`. Every admin write calls `revalidateBlog(...slugs)` (`revalidate.ts`), which refreshes `/`, `/blog`, the sitemap and each affected post, including the old slug on rename.
- Child pages set `title` **without** the site suffix: the layout's `title.template` adds `| Swayam`. Use `{ absolute }` for a full custom title.

### Admin API (`app/api/blog/**`)

Every admin route calls `checkApiKey(req)` (header `x-api-key`) first. Only `GET /api/blog/images/[id]` is public.

| Method & path | Purpose |
|---|---|
| `GET /api/blog?search=&series=&category=&all=true&page=&limit=` | Paginated list (limit ≤ 200); `all=true` includes hidden posts |
| `POST /api/blog` | Create/update (details below). Returns 201 when created, 200 when updated, 409 on slug conflict, 400 on validation errors. |
| `GET /api/blog/[slug]` | Parsed post + metadata + `active` (422 if the stored YAML is broken) |
| `PATCH /api/blog/[slug]` | `{ active: boolean }` |
| `GET /api/blog/raw/[slug]` | Raw YAML strings + metadata + timestamps |
| `GET /api/blog/series[?series=]` | `SeriesSummary[]` (also used by the admin login to verify the key) |
| `POST /api/blog/validate` | `{ yaml }` → `{ valid, parsed, warnings }` or `{ valid: false, error, details }` |
| `POST /api/blog/upload` | multipart `file` (JPEG/PNG/WebP/GIF/AVIF, ≤ 5 MB) → `{ url }`; 413 if too big, 415 if not an image |
| `GET /api/blog/images/[id]` | Public image bytes, immutable cache |

`POST /api/blog` body:
- Required: `slug`, `yaml`.
- Optional: `originalSlug` (rename), `active`, the translations, the series fields and the metadata.
- Text fields: omitted = unchanged, `""` = cleared (this is how a post leaves a series).
- Validates the slug (kebab-case), the series slug, every YAML version (errors name the language) and the category.

### Admin UI

`app/admin/page.tsx` wires together the hooks in `features/admin/hooks/`:

- **Login** checks the key against the API and shows "Wrong API key" / "not configured" errors.
- `useAdminData`: loads posts and series; `refresh()` re-fetches; `loading` is derived from the request.
- `useEditorForm`: a single `EditorForm` object. `formFromPost` loads it from the API; `formToSaveBody` sends **every** field (empty = clear) plus `active`.
- `useDrafts`: local drafts in `localStorage`. They autosave on every edit (in the event handler, not in an effect).
- `useDebouncedValue`: the search box.
- Views (`DashboardView`, `EditorView`, `SeriesView`) receive data plus callbacks. `EditorView` takes `form` + `onFieldChange(key, value)`.
  - The Publish step has a **Visibility** toggle; a new hidden post saves with "SAVE HIDDEN".
  - Validation shows errors and warnings.
- **Images:** `ImageManager` uploads through `onUpload` (the page adds the API key) and writes the URL with `setImageSrc` (by figure number via js-yaml, adding SRC if missing). The YAML is re-serialised, so its formatting gets normalised.
- AI-assisted authoring works by clipboard only (`SCHEMA_PROMPT` / `TRANSLATION_PROMPT`). The app makes no LLM API calls.

### Testing the blog & sample posts

There is no test runner in the repo. To exercise the blog safely, use a **sample database**, never the real one: new posts default to visible and appear on the live site.

`scripts/seed-sample-blogs.mjs` + `scripts/sample-blogs/*.yaml` is a sample set (slugs prefixed `sample-`) that covers every feature:

| Sample | Shows |
|---|---|
| `anatomy-of-a-web-request` | every component, all IMAGE aspects/placements, uploaded + remote images, inline markdown (bold/italic/code/links, escaped `<html>`), drop cap, hand-written `SIDEBAR_TOC`, SEO overrides; newest post → homepage tape |
| `bits-and-bytes` / `packets` / `protocols` | a 3-part series (`how-computers-talk`): series nav, part labels, series grouping beating category |
| `why-software-breaks` | English + Hindi + Hinglish: language modal, header switcher, `lang` attribute |
| `field-notes` | numeric NUMs, nested `- IMAGE:` with CAPTION, flow-style components, `VALUE` stats, no kicker/quote/TOC, no category ("Uncategorized"), an unfinished image (hidden + admin warning) |
| `the-hidden-cost-of-convenience` | `deep-currents`, custom `ogImage` (JPEG), five sections for the active-section TOC |
| `why-is-it-called-a-bug` | `footnotes`, single short section |
| `unpublished-draft` | `active: false`: admin-only, 404 on the site |

Run it against a server that uses a throwaway MongoDB. Shell env vars override `.env`, and `NEXT_DIST_DIR` keeps that build out of the real `.next`:

```bash
docker run -d --name blog-sample-db -p 27999:27017 mongo:7        # or any local MongoDB
export MONGODB_URI=mongodb://127.0.0.1:27999/blogsample BLOG_API_KEY=sample-key NEXT_DIST_DIR=.next-sample
npx next build && npx next start -p 3125
node scripts/seed-sample-blogs.mjs --url http://localhost:3125 --key sample-key   # re-runnable (updates in place)
```

To load the samples into a **real** database, add `--hidden`. Every sample is then saved as hidden (admin-only) and you publish the ones you want from `/admin`:
`node scripts/seed-sample-blogs.mjs --url http://localhost:3000 --key <BLOG_API_KEY> --hidden`

Notes:
- `next build` with a custom `NEXT_DIST_DIR` rewrites `tsconfig.json` (adds `.next-sample/types` includes and reformats it). Revert that change; nothing needs it.
- The Open Graph renderer (Satori) only draws PNG/JPEG/GIF. A WebP/AVIF `ogImage` falls back to the generated card.

## Contact form (`features/contact`)

`ContactFormSection` (or the WebMCP agent tool) → `POST /api/contact` `{ name, email, message, website? }` → Telegram `sendMessage`.

| File | Role |
|---|---|
| `message.ts` | `CONTACT_LIMITS` (name 120, email 254, message **3500**), `validateContact` and `formatContactMessage`. The form UI shares these limits. |
| `telegram.ts` | `sendTelegramMessage`: plain text (no `parse_mode`, so user text can't inject formatting), 10 s timeout, throws without leaking the token. `TELEGRAM_API_BASE` overrides the API host for tests. |
| `rateLimit.ts` | In-memory limit of 5 messages per IP per 10 min. Best-effort: it is per instance on serverless. |
| `agentTool.ts` | Registers the form as a WebMCP tool. Agent messages are labelled; detection is by explicit flag/header only, never the user-agent. |

Responses:

| Status | Meaning |
|---|---|
| 200 | Sent |
| 400 | Validation failed or bad JSON. Readable message; the form shows it. |
| 429 | Rate limited |
| 502 | Telegram failed or timed out |
| 503 | `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` missing |

- **Honeypot:** a hidden `website` field gets a fake 200 when filled, so bots don't retry and nothing is sent.
- The message limit must stay under Telegram's 4096-character cap, including the header lines.
- **Checking credentials without sending anything:** `GET https://api.telegram.org/bot<token>/getMe` (token valid?) and `…/getChat?chat_id=<id>` (bot can reach the chat?).
- **Testing:** start the server with `TELEGRAM_API_BASE` pointing at a local fake API, so no real messages are sent.

## Analytics (`features/analytics`)

**Mixpanel is the only analytics tool** (GA4 and Clarity were removed).

- `AnalyticsScripts` in the root layout initialises the npm SDK once (`MixpanelInit`). Settings: token in `config/site.ts`; `autocapture: true` (page views, clicks, scrolls, form submits) and `record_sessions_percent: 100` (session replay).
- `track.ts` is the **only** event API. Never call `mixpanel` directly; every function is a safe no-op on the server.

| Event | Function | Fired from |
|---|---|---|
| View Item | `trackViewItem` | project & blog pages (`PageViewTracker`) |
| Blog Read Depth | `trackReadDepth` via `useReadDepth` | blog article, once each at 25/50/75/100% |
| Select Blog Language | `trackLanguageSelect` | language modal / switcher |
| Click Nav | `trackNavClick(label, location, target)` | header, floating nav, footer (incl. "Writing", "Back to orbit"), CTA "peek at my work" |
| Click Case Study | `trackCaseStudyClick` | project card screenshot + button |
| Click External Link | `trackExternalLink(type, url, location)` | project live links, GitHub repos button, social icons (footer + floating nav) |
| Click Announcement | `trackAnnouncementClick` | homepage tape |
| Generate Lead | `trackFormLead` / `trackCtaLead` | contact form sent / "Hit Me Up" |
| Contact Form Error | `trackContactError(status, reason)` | contact form failures (400/429/502/503/network) |
| Click Email | `trackEmailClick(location, "mailto" \| "copy")` | contact section, error banner, footer email + copy |

New interactions get a function in `track.ts` with Title Case event names and snake_case properties.

**Privacy:** there is no cookie-consent banner. Mixpanel session replay records every session. Add consent before targeting EU/UK visitors.

## Positioning, SEO & agent discovery

**Positioning:** a freelance website & mobile app developer in **Indore** (Madhya Pradesh, India) helping businesses go online. Offerings:
- **Core:** websites, Android/iOS apps, SEO/GEO/AEO.
- **Proof of range:** SaaS, blockchain/Web3, applied AI and automation.

The strategy is local first, then India-wide. The primary keyword is "freelance website (& app) developer in Indore". Keep it in the home `<title>` and description, `SITE.tagline`, the hero subline and the About copy. Don't keyword-stuff.

**Single sources (edit these, not the pages):**

| What | Where | Feeds |
|---|---|---|
| Role, tagline, location, `areaServed` | `SITE` in `config/site.ts` | metadata, hero subline, JSON-LD, llms files |
| Services | `data/services.ts` | About service cards (anchor ids = slugs), `ProfessionalService.hasOfferCatalog`, llms files |
| FAQ | `data/faq.ts` | visible `FaqSection` **and** `FAQPage` JSON-LD (Google requires them to match), llms-full |

FAQ answers are answer-first and about 40–60 words, so featured snippets and AI assistants can quote them (AEO/GEO).

**JSON-LD** (`lib/seo/jsonLd.ts`):
- Person (`jobTitle`, address, `knowsAbout`).
- WebSite.
- ProfessionalService: a local, service-area business with an Indore address, `areaServed` (city/state/country) and the service catalogue.
- FAQPage, `breadcrumbJsonLd(trail)`, `articleJsonLd(...)`.
- Render each with `<JsonLd data={...} />`.

Each project/post has `generateMetadata`, a canonical URL (`absoluteUrl`) and a dynamic `opengraph-image.tsx`. `sitemap.ts` combines static routes, active blog slugs and project slugs.

**AI-crawler files (GEO):**
- `/llms.txt`, `/llms-full.txt` and `/index.md` are **route handlers** generated by `lib/seo/llms.ts` from SITE, services, FAQ, projects and **published** posts. They revalidate hourly and on every blog write.
- Never hand-write them again. Hand-written copies drifted from reality and linked to posts that didn't exist.
- `proxy.ts`:
  - serves `/llms.txt` on `/` when the request has `Accept: text/markdown`;
  - marks the files `noindex` with a canonical `Link`;
  - adds `Vary: Accept` and a `Link: </llms.txt>` header to every page.

**Off-site (owner's to-do, not code):**
- Google Business Profile as a service-area business in Indore, address hidden.
- Consistent name/email/phone on citations: Justdial, IndiaMART, Sulekha, LinkedIn, Clutch/GoodFirms.
- Ask every client for a Google review.
- Publish blog posts on the keyword plan's topics.

