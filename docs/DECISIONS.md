<!-- SPDX-License-Identifier: MIT -->

# Decisions — Bhunia Medical (Demo)

> The anti-re-ask register (`site-rule.md` §3). Every question is answered here **ONCE**. Later chats read this file before asking anything. Re-asking a recorded answer is a defect. Changing an owner answer is a **GATE**.

## Owner decisions

- **2026-12-17** — Direction & v1 scope? — **Option A: Full 9-Module Core Platform (Demo / portfolio)** to show the shopkeeper (Public site + Admin, Doctor, Patient, and Receptionist dashboards + scheduling + race-safe booking + tokens/live queue + TV display + cash receipts + simulated in-app notifications). Seeded sample data only, clearly labeled as a demo. Razorpay, digital prescriptions, medical-report uploads, external SMS/WhatsApp APIs, pharmacy store, and advanced features deferred to Post-v1.
- **2026-12-17** — Stack tier & runtime? — Delegated to agent (*"You decide it will be demo to show the shopkeeper"*). See Agent decisions below (Cloudflare Workers + Static Assets + D1 + Hono 5 JSX SSR + Drizzle + Tailwind v4).
- **2026-12-17** — Time budget? — **Flexible / no fixed ceiling** (sized into 14 phases: `0`, `0-D`, `1`–`12`).
- **2026-12-17** — Languages & locales? — **English + Bengali (`en` / `bn`)**, URL-prefixed (`/en/...`, `/bn/...`).
- **2026-12-17** — Analytics? — **None** (zero third-party trackers, zero non-essential cookies).
- **2026-12-17** — Monetization? — Clinic consultation fees only (cash-recording demo in v1; no ads; Razorpay deferred to Post-v1 per brief priority — no objection raised in Batch A).
- **2026-12-17** — Plan approval? — **Approved** by owner (after reviewing the full plan report; includes Law 13 Tier 4 waiver and Law 3 flexible time budget).
- **2026-12-17** — Connected repository confirmed? — **Yes — `pabi277/Demo-med-shop`** (existing Arena-connected repo; no new repo created).
- **2026-12-17** — License? — **MIT** (add root `LICENSE` in Phase 0).
- **2026-12-17** — Git author identity? — **`pabi277 <204871773+pabi277@users.noreply.github.com>`** (confirmed 2026-12-17; GitHub privacy-preserving noreply address matching `git var`).
- **2026-12-17** — Site name + domain strategy? — **Bhunia Medical** (displayed as **Bhunia Medical (Demo)** while `DEMO_MODE=true`) · **Free `*.workers.dev` subdomain now; custom domain purchase later** (separate money gate when it happens).
- **2026-12-17** — Cloudflare first-use setup timing? — Build and verify Phase 0 locally + CI first (with Arena live preview), then guide the owner click-by-click through the free Cloudflare Workers Builds + D1 setup before marking Phase 0's permanent `*.workers.dev` preview complete.
- **2026-12-17** — Cloudflare Worker project & D1 DB ID — Owner connected `pabi277/Demo-med-shop` to Cloudflare Worker project **`demo-med-shop`** (with Build `npm run build`, Deploy `npx wrangler deploy`, Preview `npx wrangler preview`, Preview builds enabled) and created D1 database **`bhunia-medical-db`** (`database_id`: `8fdbfaa6-767c-4ce3-9e19-b351b4696d34`, non-secret UUID).
- **2026-12-17** — **Hard rule: `site-prompt.md` timing & thinking-model header** — Owner mandated: (1) Always deliver/print the `site-prompt.md` next-chat continuation prompt **only after** the phase PR is merged to `main` (never before merge; keep `site-prompt.md` updated in git before merge as backup, and emit the copyable prompt block in chat post-merge with the merged state). (2) `site-prompt.md` must **always** start at the **very top** (first visible lines) with the thinking/reasoning model request notice (`Model request: I want a thinking (reasoning) model for this chat.` + `NOTICE (model)` block, matching the first prompt).

## Law waivers (owner-approved exceptions to `site-rule.md`)

- **2026-12-17** — **Law 13 (static-first) → Tier 4 backend/DB/auth** — Recorded observed need: Option A requires 4 role-based logins, atomic concurrent double-booking prevention across devices, and a live patient queue. *(Approved with plan on 2026-12-17.)*
- **2026-12-17** — **Law 3 (time budget)** — Owner set time budget to **flexible / no fixed ceiling**; roadmap expanded to 14 phases (`0`, `0-D`, `1`–`12`) for the 9-module scope. Law 4 kill test (30 days post-Phase 12) remains active.

## Agent decisions (reversible — object if wrong)

- **2026-12-17** — **Tier 4 stack: Cloudflare Workers (Static Assets) + D1 (SQLite) + Hono 5 (JSX SSR + API) + Drizzle ORM + Zod + Tailwind CSS v4 + vanilla TS Fetch** — Selected per owner's delegation (*"You decide"*). Why: ₹0, no credit card, no non-commercial restriction (unlike Vercel Hobby, whose Oct 2026 ToS also adds AI model training, and GitHub Pages), automatic per-branch preview URLs, zero 15-min cold sleep, real cross-device D1 SQL `UNIQUE` slot locking, and tiny SSR HTML payload well within the 150 KB / Lighthouse ≥90 budget. — *Reversible on objection (changing tier/stack after Phase 0 is a GATE).*
- **2026-12-17** — **Print-to-PDF via `@media print` + `window.print()` (instead of jsPDF/pdf-lib/pdfmake)** — Ensures accurate Bengali conjunct (যুক্তাক্ষর) shaping via the browser engine, 0 KB font-bundle bloat, and direct counter printing. — *Reversible on objection.*
- **2026-12-17** — **Excel export via UTF-8 BOM RFC 4180 `.csv` with formula-injection escaping** — Zero dependencies, intact Bengali text in Excel/Sheets. — *Reversible on objection.*
- **2026-12-17** — **One CSS system (Tailwind v4) & one icon set (`@tabler/icons`, inline SVGs only)** — Replaces Bootstrap 5 suggestion to avoid generic default look and Popper JS; pure MIT icon license with medical coverage. — *Reversible on objection.*
- **2026-12-17** — **Theme mode: light-only for public & dashboards + high-contrast dark mode for `/queue-display` TV screen** — Keeps clinical readability crisp and prevents half-finished dark styles across 25+ views. Visual Pass evaluates dark mode on `/queue-display` and light mode everywhere else. — *Reversible on objection.*
- **2026-12-17** — **PBKDF2-SHA-256 capped at 100,000 iterations + `SESSION_PEPPER` (demo only)** — Hosted Cloudflare Workers rejects PBKDF2 >100,000 iterations. Versioned hash format preserves an upgrade path to Argon2id/scrypt/managed auth before any real-clinic launch. — *Reversible on objection (mandatory upgrade before live clinic use).*
- **2026-12-17** — **Demo Mode guardrails (`DEMO_MODE=true`)** — Prominent EN/BN demo banner, one-click demo role switcher on login, admin Reset Demo Data button, safe-demo WhatsApp button (shows preview modal instead of messaging a real number), and click-to-load Google Maps facade. All gated off when `DEMO_MODE !== 'true'`. — *Reversible on objection.*
- **2026-12-17** — **Demo doctor avatars (no Cloudflare R2)** — R2 requires a payment card on file. Demo uses validated ≤512 KB resized uploads (JPEG/PNG/WebP) or original SVG monogram avatars; zero scraped photos. — *Reversible on objection.*
- **2026-12-17** — **Connected-app mirrors off by default** — Per AppFlow `CONNECTIONS.md`, GitHub markdown is the single source of truth; no Drive/Sheets/Docs/Notion/Linear/Gmail/Vercel artifacts created without explicit owner go-ahead. — *Reversible on objection.*
- **2026-12-17** — **`@tailwindcss/cli@4.3.5` (instead of `@tailwindcss/vite@4.3.5`)** — Emits deterministic minified `public/assets/app.css` served directly by Cloudflare Workers Static Assets alongside Hono SSR HTML without a client JS bundle (17.5 KB minified in Phase 0; gitignored and regenerated on `npm run build` / `npm run dev`). — *Reversible on objection.*
- **2026-12-17** — **`@cloudflare/vitest-plugin@1.12.1` + `vitest@5.1.2` (instead of `@cloudflare/vitest-pool-workers@0.23.0` + `vitest@4.1.12`)** — `@cloudflare/vitest-pool-workers@0.23.0` pinned an older `miniflare@5.20260815.0-alpha` and triggered an npm 10.9.8 Arborist `#loadPeerSet` (`edgesOut`) crash against `@vitest/browser-playwright@5.1.2`. The official replacement `@cloudflare/vitest-plugin@1.12.1` (MIT, published 2026-12-16) aligns with `miniflare@5.20261210.1` and `vitest@5.1.2` cleanly (zero peer errors). — *Reversible on objection.*
- **2026-12-17** — **`@cloudflare/vite-plugin@1.72.2` (`latest-1`) instead of `2.1.1`** — `2.1.1` (published 2026-12-16) dropped `wrangler.jsonc` loading in favor of `cloudflare.config.ts`. Pinning `1.72.2` (published 2026-12-11, supports `vite@8` and `wrangler@^4.171.0`) keeps `wrangler.jsonc` as the single source of truth across Wrangler CLI, D1 migrations, `getPlatformProxy`, `@cloudflare/vitest-plugin`, and Cloudflare Workers Builds. — *Reversible on objection.*
- **2026-12-17** — **Phase 0 preview frame headers** — `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` are enabled in Phase 0 (plus `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` on `/api/*`). `X-Frame-Options` / `frame-ancestors` are omitted during dev/preview so cross-origin preview sandboxes (such as Arena's live preview iframe) render cleanly; strict production CSP ships in Phase 12. — *Reversible on objection.*
- **2026-12-17** — **Bilingual font delivery** — English pages preload the self-hosted Plus Jakarta Sans variable Latin subset; the `বাংলা` language-toggle label uses self-hosted Noto Sans Bengali on demand so it remains legible without an OS Bengali font. Bengali pages preload Noto for Bengali glyphs and use a system fallback for Latin glyphs. Transfer budgets count every WOFF2 file each locale route can request (both fonts for EN, Noto for BN); only the primary locale font is preloaded. Font files and OFL notices are copied from pinned packages during the build. — *Reversible on objection.*
- **2026-12-17** — **First-load weight accounting** — The ≤150 KiB page-transfer budget counts HTML and CSS after Brotli compression plus the full WOFF2 bytes requested by that locale; this models the browser-facing Worker Static Assets transfer instead of charging compressible text at its raw source size. — *Reversible on objection.*
- **2026-12-17** — **Safe-demo WhatsApp control** — Use the native HTML Popover API for a dismissible safety notice; do not use a WhatsApp URL, phone number, external API, or client script. — *Reversible on objection.*

### Phase 1 — Public Website — Core Pages (2026-12-20, reversible — object if wrong)

- **2026-12-20** — **Homepage quick search is a server-side GET filter, no client search library** — `GET /{locale}/?q=<text>&specialty=<slug>` filters the six sample doctors in the Worker with a case-insensitive substring match on EN/BN name and specialization; specialty chips are plain links that preserve `q`, and an unknown slug is ignored rather than erroring. Rejected `fuse.js@7.5.0` (Apache-2.0, 417 KB unpacked) and `pagefind@1.6.0` (MIT) as oversized for six rows and unnecessary without JS. — *Reversible on objection; revisit if the directory grows past the Phase 2 paginated list.*
- **2026-12-20** — **FAQ accordion uses native `<details>/<summary>`, no Radix** — Rejected `@radix-ui/react-accordion@1.3.6` (MIT) for its React peer dependency; `<details>` is keyboard-accessible with zero JS. First item renders `open`. — *Reversible on objection.*
- **2026-12-20** — **Contact form validates with the existing pinned Zod only** — Rejected `libphonenumber-js@1.13.19` (MIT, 10.2 MB unpacked); one Zod schema + a small `normalizeIndianMobile` rule (`+91` + 10 digits starting 6–9; accepts spaces, dashes, leading `0`) covers the need. Unticked consent checkbox is required; hidden `website` honeypot is silently discarded with a 303 and no insert. Consent notice version `phase1-v1`. — *Reversible on objection.*
- **2026-12-20** — **Click-to-load map is a self-built facade, not Leaflet or a Maps JS loader** — Rejected `leaflet@1.9.4` (BSD-2-Clause, 3.7 MB unpacked) and `@googlemaps/js-api-loader@2.1.3` (Apache-2.0). Initial HTML contains no `<iframe>` and no Maps/WhatsApp request; a ~0.9 KiB vanilla TS IIFE (`src/client/site.ts` → `public/assets/site.js`, `defer`, contact page only) validates the server-provided URL against `^https://(www.)?google.com/maps/embed?...` and injects the iframe only on button click. In `DEMO_MODE=true` with no owner-verified clinic map URL, the facade targets a clearly labelled West Bengal **demo region** embed (`DEMO_REGION_MAP_URL`); with `DEMO_MODE=false` and no verified URL, no load button is rendered. — *Reversible on objection; an owner-supplied verified Google Maps embed URL replaces the demo region via `site_settings.map_embed_url`.*
- **2026-12-20** — **Doctor avatars are text monograms, not images** — `DoctorCard` renders initials inside a `role="img"` element with an `aria-label`; no scraped photos or R2 uploads in Phase 1. — *Reversible on objection.*
- **2026-12-20** — **Built client script is git-ignored like the built CSS** — `public/assets/site.js` joins `public/assets/app.css` in `.gitignore`; `npm run build` (and CI) rebuilds it via `npm run build:client` before the Worker build, so the deployed Static Assets always include it. — *Reversible on objection.*
- **2026-12-20** — **Deterministic EN/BN date and weekday formatting** — `src/lib/format.ts` uses manual month/weekday tables instead of `Intl.DateTimeFormat('en-IN')`, which produced an extra comma and platform-dependent Bengali month names; Bengali digits are localised in fees, tokens and dates. — *Reversible on objection.*

## Third-party licences (pinned in `package.json`, verified 2026-12-17; no new packages added in Phase 1, 2026-12-20)

- `hono@5.0.3` — MIT — DEPEND (runtime SSR/API)
- `drizzle-orm@0.45.4` — Apache-2.0 — DEPEND (runtime SQL ORM)
- `zod@4.6.7` — MIT — DEPEND (runtime validation; Phase 1 contact form schema)
- `@hono/zod-validator@0.9.1` — MIT — DEPEND (runtime validation middleware)
- `tailwindcss@4.3.5` + `@tailwindcss/cli@4.3.5` — MIT — DEPEND (build CSS)
- `@tabler/icons@3.59.0` — MIT — ADAPT *(Phase 0-D: 11-icon inline SVG sprite subset; Phase 1: expanded to 35 outline paths in the same sprite, still no runtime; attribution in `src/components/icons.tsx`; full MIT notice at `docs/licenses/Tabler-Icons-MIT.txt`)*
- `@fontsource-variable/plus-jakarta-sans@5.3.1` — OFL-1.1 — DEPEND *(Phase 0-D: self-hosted variable Latin WOFF2; build copies the package's OFL notice into Static Assets)*
- `@fontsource-variable/noto-sans-bengali@5.3.1` — OFL-1.1 — DEPEND *(Phase 0-D: self-hosted variable Bengali WOFF2; build copies the package's OFL notice into Static Assets)*
- `drizzle-kit@0.31.11` — MIT — DEPEND (dev/CI migrations only)
- `vite@8.4.4` + `@cloudflare/vite-plugin@1.72.2` — MIT — DEPEND (dev/build only)
- `wrangler@4.175.0` — MIT OR Apache-2.0 — DEPEND (dev/deploy CLI only)
- `@cloudflare/workers-types@5.20261216.1` — MIT OR Apache-2.0 — DEPEND (dev type definitions only)
- `typescript@7.0.2` — Apache-2.0 — DEPEND (dev typecheck only; verified clean in Phase 0)
- `vitest@5.1.2` + `@cloudflare/vitest-plugin@1.12.1` — MIT — DEPEND (dev/CI tests only)
- `html-validate@11.29.0` — MIT — DEPEND (CI gate only)
- `@axe-core/cli@4.14.1` — MPL-2.0 — DEPEND *(Phase 0-D: CI-only EN/BN accessibility gate; never imported into the Worker or shipped)*
- `@lhci/cli@0.17.0` — Apache-2.0 — DEPEND *(planned Phase 12; CI gate only)*

## Open (decide-once / gate items not yet answered)

- First-use Cloudflare Workers Builds setup (owner action at Phase 0, ₹0, no card — click-by-click guide delivered).
- Optional connected-app mirrors (only if owner later asks).
