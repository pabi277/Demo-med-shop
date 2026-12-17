<!-- SPDX-License-Identifier: MIT -->

# Website — Bhunia Medical (Demo)

> Page-by-page specification (per AppFlow `PLAN.md` §1 & `knowledge/dedicated-website.md`). Ships the **two-face dedicated website** by default — a rich, mobile-first **human face** and a simple, factual **AI face** (`answers.html` + `llms.txt`) — in both **English (`/en/`)** and **Bengali (`/bn/`)**, backed by the 4 role dashboards. All pages in v1 display clearly labeled **sample demo data** (zero invented real clinic claims, Law 14).

## Frozen Design Tokens & Shared Shell (Phase 0-D)

**Status: frozen 2026-12-17.** These values are the single source of truth for every page and component. Tailwind utilities must resolve to this palette; do not use an unrelated default Tailwind color shade or an arbitrary hex value.

| Token | Value | Use |
|---|---|---|
| `navy-900` | `#0B2545` | Primary text, brand mark, hero surface |
| `navy-800` | `#133C68` | Navy hover and secondary hero surface |
| `navy-100` | `#DBE7F2` | Quiet informational border |
| `navy-50` | `#EEF4FA` | Quiet informational surface |
| `green-900` | `#064E3B` | Deep semantic green |
| `green-800` | `#0B6145` | Accessible green text and icons |
| `green-700` | `#0E7A57` | Primary medical-green action |
| `green-400` | `#34D399` | Accent only |
| `green-200` | `#A7F3D0` | Success border |
| `green-100` | `#D1FAE5` | Light text on navy |
| `green-50` | `#ECFDF5` | Success surface |
| `white` | `#FFFFFF` | Content surface and reversed text |
| `surface` | `#F6F9FC` | Page canvas |
| `ink-muted` | `#475569` | Supporting text |
| `border` | `#CBD5E1` | Standard component boundary |
| `border-ui` | `#64748B` | High-visibility control boundary |
| `warning` / `warning-50` / `warning-border` | `#92400E` / `#FFFBEB` / `#FCD34D` | Demo notices and warning state only |
| `error` / `error-50` | `#B91C1C` / `#FEF2F2` | Actionable error state only |

**Typography and delivery:** English uses self-hosted `@fontsource-variable/plus-jakarta-sans@5.3.1` (OFL-1.1, variable Latin WOFF2, 27,348 bytes); Bengali uses self-hosted `@fontsource-variable/noto-sans-bengali@5.3.1` (OFL-1.1, variable Bengali WOFF2, 107,720 bytes). English pages preload Plus Jakarta Sans; the `বাংলা` language-toggle label uses Noto Sans Bengali on demand so that it remains legible when the host system has no Bengali font. Bengali pages preload Noto for Bengali glyphs and use a system fallback for Latin glyphs. The transfer-budget check counts both WOFF2 files on English routes because both can be requested. Font files and their OFL notices are copied from pinned npm packages during the build into `public/assets/fonts/` and served locally—no font CDN or runtime fetch. Reduced-motion preferences are respected; color is never the only status cue.

**Icons and shell:** `@tabler/icons@3.59.0` (MIT) supplies an inline, one-page SVG sprite subset only—no icon font, remote asset, React wrapper, or client runtime. The shared Hono JSX shell owns the skip link, accessible `<details>` mobile drawer, `DEMO_MODE` banner, `EN | বাংলা` route-preserving toggle, semantic footer, and safe WhatsApp demo popover (it never opens WhatsApp or sends a message). Locale pages emit absolute canonical plus `en`, `bn`, and `x-default` alternates. The Phase 0-D `/demo-tokens` specimen and localized variants are preview-only, require both `ENVIRONMENT=preview` and `DEMO_MODE=true`, and carry both meta and response-header `noindex`.

## Sitemap Tree (No Code)

- `/` → redirects (`302`) to `/en/` (or saved locale cookie `/bn/` when explicitly selected by the user)
- `/en/` & `/bn/` *(public human face)*
  - `/` — Homepage
  - `/about` — About Us
  - `/doctors` — Our Doctors (searchable, filterable, paginated)
  - `/doctors/:slug` — Doctor Profile (per doctor)
  - `/services` — Medical Services
  - `/book` — Online Doctor Appointment Booking (with `?doctor=:slug` shortcut)
  - `/book/confirm/:bookingCode` — Confirmation + printable PDF slip link
  - `/book/manage` — Lookup / Cancel / Reschedule by Booking ID + mobile
  - `/queue` — Live Public Queue Status (privacy-masked: token + initials only)
  - `/pharmacy` — Pharmacy / Medicine Store (*Coming Soon* future-ready preview)
  - `/faq` — Frequently Asked Questions
  - `/contact` — Contact Us (demo info, click-to-load Maps facade, inquiry form)
  - `/privacy` — Privacy Policy & Demo Data Notice
- `/en/answers.html` & `/bn/answers.html` *(public AI face)*
- `/llms.txt` · `/robots.txt` · `/sitemap.xml` *(crawlable discovery root files)*
- `/queue-display` *(digital waiting-room TV/kiosk display — `noindex`)*
- `/login` · `/register` · `/admin/login` · `/doctor/login` · `/reception/login` *(auth routes — `noindex`)*
- `/admin/*` *(Admin Dashboard — `noindex`, server-RBAC `admin`)*
  - `/admin` (overview KPIs), `/admin/doctors`, `/admin/schedules`, `/admin/appointments`, `/admin/patients`, `/admin/services`, `/admin/content`, `/admin/receptionists`, `/admin/approvals`, `/admin/payments`, `/admin/reports`, `/admin/notifications`, `/admin/audit`, `/admin/settings`
- `/doctor/*` *(Doctor Dashboard — `noindex`, server-RBAC `doctor`)*
  - `/doctor` (today + queue), `/doctor/upcoming`, `/doctor/schedule`, `/doctor/appointments/:id`, `/doctor/patients/:id`, `/doctor/availability`, `/doctor/prescriptions` (*Post-v1 preview*)
- `/reception/*` *(Receptionist Dashboard — `noindex`, server-RBAC `receptionist`)*
  - `/reception` (today's schedules + live queue), `/reception/walk-in`, `/reception/book`, `/reception/appointments`, `/reception/payments`
- `/patient/*` *(Patient Dashboard — `noindex`, server-RBAC `patient`)*
  - `/patient` (upcoming + live status), `/patient/history`, `/patient/family`, `/patient/profile`, `/patient/receipts`, `/patient/notifications`, `/patient/records` (*Post-v1 preview*)
- `/print/slip/:bookingCode` & `/print/receipt/:receiptNo` *(clean `@media print` bilingual PDF views — authorized/token-checked, `noindex`)*

Every public leaf page is reachable in **≤ 2–3 clicks** from `/en/` and `/bn/`.

---

## Pages at a Glance (Public Two-Face Set)

| Page | Face | Purpose | Key content & elements | SEO / AI notes |
|---|---|---|---|---|
| `/[lang]/` (Home) | Human | Introduce Bhunia Medical & start booking immediately | Demo banner; hero with 1 primary CTA (*Book Appointment*) + secondary (*Find a Doctor*); quick specialty/name search; specialty chips; featured sample doctors (upfront fee + next slot); 3-step booking guide; masked live-queue teaser; clinic highlights; FAQ preview; safe-demo WhatsApp button. | Unique `<title>` ≤60 chars, meta description ≤155 chars, `<h1>`, canonical, `hreflang` `en`/`bn`/`x-default`, `1200×630` PNG OG card, link to `answers.html` & `llms.txt`. |
| `/[lang]/about` | Human | Explain clinic mission, facility & hours | Clearly labeled demo intro, sample timings, core care pillars, *"What is live vs Post-v1"* transparency block, CTA to book. | Canonical, `hreflang`, honest Demo Mode wording. |
| `/[lang]/doctors` | Human | Help patients find an available doctor fast | Search by name, filter by specialization & weekday, paginated grid (12/page); each card shows avatar (`alt`), normalized `Dr.` name, degrees, specialty, experience, fee (`₹`), days, live next-available badge, *View Profile* & *Book*. | Canonical (strip noisy empty params), `hreflang`, zero DOM duplication. |
| `/[lang]/doctors/:slug` | Human | Give full trust context & direct booking for 1 doctor | Breadcrumb, avatar, normalized name, qualification, specialty, experience, languages, consultation fee, room label, bio, weekly shift table, next-open date, doctor-specific FAQ, direct *Book Appointment* CTA. | Dedicated clean URL, `Physician` / `FAQPage` JSON-LD (marked demo), canonical, `hreflang`. |
| `/[lang]/services` | Human | Show clinic services under one roof | Primary service cards (OPD consultations, sample diagnostics, etc.) + compact *"Also available"* secondary tiles; bottom dual CTA (*Book* + *Contact*). | Canonical, `hreflang`, structured headings. |
| `/[lang]/book` | Human | Complete race-safe appointment booking | 3-step flow: (1) choose doctor/specialty, (2) weekly & monthly calendar + tappable Morning/Afternoon/Evening slot grid (color + text/icon), (3) patient details (or signed-in family member) + unticked DPDP-style consent checkbox → Booking ID, Token & print-to-PDF slip. | Self-canonical, `hreflang`, inline accessible validation, `409 Conflict` auto-refresh. |
| `/[lang]/queue` | Human | Let waiting patients see live queue safely | Per-doctor card showing Current Token, Next Token (initials only), Patients Ahead, and ETA. Zero full names or phone numbers exposed. Link to TV display screen. | Keep indexable summary (contains no PII). |
| `/[lang]/pharmacy` | Human | Preview future Medicine Store module | Honest *"Coming Soon (Post-v1)"* module overview (medicine ordering, inventory, prescription check) — no fake checkout or dead buttons. | Canonical, `hreflang`. |
| `/[lang]/faq` | Human | Answer common patient questions | Accessible `<details>/<summary>` accordion (booking, tokens, fees, cancellation/reschedule, walk-ins, live queue, demo mode). | Canonical, `hreflang`; mirrors `answers.html` facts. |
| `/[lang]/contact` | Human | Provide location, hours & inquiry form | Labeled demo address/phone/email/hours, click-to-load Google Maps facade (no third-party request until clicked), contact form (name, mobile, message, unticked consent) persisted to D1. | Canonical, `hreflang`. |
| `/[lang]/privacy` | Human | Disclose real data flows honestly | Plain-language EN/BN policy: demo-only notice (*do not enter real patient data*), D1 storage, zero analytics/trackers, essential session cookie only, consent withdrawal, deletion path, Cloudflare hosting note. | Canonical, `hreflang`, linked from footer & every form. |
| `/[lang]/answers.html` | **AI** | Single-page, fast, structured Q&A for AI & humans | Every core question together (what it is, demo status, services, fees, booking steps, double-booking lock, tokens/queue, cancellation, languages, privacy/cookies, Post-v1 modules, honest caveats) + `FAQPage` & `MedicalClinic` JSON-LD. Same facts as human face. | Simple semantic HTML, fast, crawlable, linked from footer & `llms.txt`. |
| `/llms.txt` | **AI** | Machine-readable plain-text summary | Concise site overview, demo disclaimer, exact links to `/en/`, `/bn/`, `answers.html`, `doctors`, `services`, `book`, `privacy`. | `text/plain; charset=utf-8`, root path. |

## Human Face vs. AI Face Contract
- **Shared:** Brand name, Navy/White/Green tokens, `Plus Jakarta Sans` + `Noto Sans Bengali`, exact same facts, strict demo-data honesty, zero contradictions.
- **Differs:** Human face uses rich cards, hero composition, visual calendar/slot grid, and interactive Fetch helpers; AI face is clean, single-column semantic prose + JSON-LD + `llms.txt` with zero JS needed.
- **Crawler hygiene:** `robots.txt` allows human and AI crawlers on public pages and disallows `/admin/`, `/doctor/`, `/reception/`, `/patient/`, `/print/`, `/api/`, `/demo-tokens`, and `/queue-display`. All private/auth/print routes also emit `X-Robots-Tag: noindex, nofollow`.

## What Is Never Shipped Here
- No invented real ratings, review counts, awards, verified-doctor badges, or real patient testimonials.
- No scraped photos, text, or layout code from comparable sites.
- No real personal contact numbers, addresses, or live patient medical records while `DEMO_MODE=true`.
- No third-party ad/analytics trackers, fake urgency countdowns, or pre-checked consent boxes.
