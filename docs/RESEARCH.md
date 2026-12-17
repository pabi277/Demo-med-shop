<!-- SPDX-License-Identifier: MIT -->

# Research — Bhunia Medical (Demo)

> Evidence-backed research for **Bhunia Medical — Smart Healthcare & Doctor Appointment Booking Management System** (demo build to show the shopkeeper). Every factual claim carries its source and check date. Rejected options stay listed so later chats never re-litigate them. (Rules: `site-rule.md`.)

## Direction Verdict Line

A bilingual (**English + Bengali**), mobile-first, two-face **smart clinic website and 4-role appointment/queue management demo** (public site + Admin, Doctor, Patient, Receptionist dashboards) for **Bhunia Medical**, on **Cloudflare Workers + D1** at **₹0** with no non-commercial clause risk, real cross-device double-booking prevention, and clearly labeled sample data.

## 1. Audience, Jobs & Search Phrases (IN / West Bengal, 2026-12-17)

| Audience | Core job | Key constraint |
|---|---|---|
| **Patients & caregivers** | Search doctors by name/specialty, verify chamber days/timings/fee upfront, book a slot/serial without calling, get Booking ID + token + printable PDF slip, track live queue / patients ahead, cancel/reschedule. | Mid-range Android phones, variable mobile data; EN & BN speakers in West Bengal. |
| **Clinic Admin** | Manage doctors, fees, multi-shift schedules, breaks/holidays/blocked dates/extra slots, appointments, patients, receptionists, bilingual content, services, cash receipts, reports, and demo reset. | Fast KPIs, zero double-bookings, paginated lists. |
| **Receptionist** | Register walk-ins, book for callers/seniors, view today's schedules, mark arrivals, issue tokens, manage live queue, print slips, record cash payments. | Unified online + walk-in queue; fast keyboard-friendly flow. |
| **Doctors** | View today's/upcoming list, patient history, daily schedule, mark checked-in/completed, advance queue, record notes/follow-ups, request schedule changes (admin approval). | Isolated to own patients/appointments; minimal taps. |

- **Exact search phrases (IN / WB, 2026-12-17):** Brand: `"Bhunia Medical"`, `"Bhunia Medical doctor list"`, `"Bhunia Medical appointment"`. English: `"doctor appointment booking online"`, `"book doctor near me"`, `"polyclinic and diagnostic centre [town/city]"`, `"online doctor consultation booking [city]"`, `"[specialty] doctor timing fee [city]"`. Bengali: `"ডাক্তারের সিরিয়াল বুক"`, `"ফোন না করেই ডাক্তার দেখানো"`, `"ডাক্তার চেম্বার [area]"` (regional WB press frames the job as booking a *serial* without calling; ABP Live Bengali, 2026-11-27). *Evidence limit:* No Keyword Planner / Search Console volume or rank data without owner-account access; none is guessed.
- **Name / factual check (Law 14):** Public directories list *"Bhunia Medical & Polyclinic & Sustha Diagnostic Centre"* in Debra, West Bengal 721126 (checked 2026-12-17). **No** real address, phone, hours, doctor, photo, fee, or testimonial is copied from directories or comparables; all demo data is synthetic and clearly labeled until the owner verifies real facts for a live rollout.

## 2. Options Compared & Chosen Direction

| Option | v1 scope | Tier & sizing | Verdict |
|---|---|---|---|
| **A · Full 9-Module Core (Demo)** | Public site + all 4 dashboards + doctor/multi-shift scheduling + race-safe booking + tokens/live queue + TV screen + cash receipts + simulated in-app notifications. Sample data + demo role switcher + reset. | Tier 4 · 14 phases (`0`, `0-D`, `1`–`12`) · flexible budget | **CHOSEN** (2026-12-17, owner pick) |
| **B · Booking + Admin Lite** | Public site + booking + single Admin dashboard; Doctor/Patient/Receptionist deferred to v1.1. | Tier 4 · ~8–11 phases · ~3–6 wks | **REJECTED** (2026-12-17) — owner wants all 9 core modules in the shopkeeper demo. |
| **C · Static + WhatsApp** | Brochure pages + static timings + `wa.me` link; zero DB/login. | Tier 1/2 · ~4–6 phases · ~1–2 wks | **REJECTED** (2026-12-17) — cannot demo slot locking, queue, or dashboards. |

- **Recorded picks (2026-12-17):** Option A (demo to show the shopkeeper) · Languages: **EN + BN** (`/en/`, `/bn/`) · Analytics: **none** · Monetization: clinic fees only (cash demo, no ads) · Time budget: **flexible / no fixed ceiling** · Stack delegated to agent.
- **Deferred to Post-v1:** Razorpay live checkout, formatted digital prescriptions & medical-report uploads, WhatsApp Business API & TRAI DLT SMS, pharmacy store/inventory, lab booking, home sample collection, video consult, AI assistant, QR check-in, smart waitlist, doctor replacement suggestions.

## 3. Clean-Room Study of Live Comparables (Checked 2026-12-17)

> Behavior/structure notes only — **never** copy code, text, images, logos, or distinctive layouts. No rank claims.

| Site (checked 2026-12-17) | What works | Where it fails | Evidence limits |
|---|---|---|---|
| **Prime Diagnostic & Polyclinic** (Kolkata, WB) — `primediagnosticandpolyclinic.com` & `/services/` | Focused single-clinic pitch; starting fee upfront; Services page splits primary cards vs compact *"Also available"* tiles; dual `tel:` + book CTAs. | Sends booking **off-site** (`gbooksindia.in`); package cards precede `<h1>`; no homepage doctor list; missing spaces in headings; `.svg` `og:image`. | Fetched homepage & services HTML; off-site portal not traversed; no Lighthouse/rank data. |
| **Apollo Clinic** (India/WB) — `apolloclinic.com` & `/for-patients/find-a-doctor` *(primary directory reference)* | Scannable doctor cards (photo, degrees, specialty, experience, languages, days, next availability, `₹` fee); quick-action strip; 3-step booking flow. | Repeated subscription banners before services; `"Dr. Dr."` duplication & repeated identical `"3 slots tomorrow"` / `"95% satisfaction"`; expiring signed S3 photo URLs; Newtown Kolkata lists `"Call to confirm"` every day; an `http://` pharmacy link. | Homepage chunk 1/7, directory chunk 1/4, Newtown snippet; modal/login untested; no Lighthouse/rank data. |
| **Suraksha Diagnostic** (WB) — `surakshanet.com/find-a-doctor/` & `/doctor/Dr-Debrup-Chakladar-Paediatrician-DOC-24069` | Clean per-doctor URL; qualification, registration label, exact days/window, `₹` fee, Maps link, inline booking fields, per-doctor FAQ. | Directory has **60 unpaginated chunks** missing fees/availability, empty `alt=""`, truncated degrees, duplicate doctors. Profile duplicates entire DOM twice; generic FAQ copy; dropdown slots; huge footer link wall. | Directory chunk 1/60, profile chunk 1/2; form untested; no Lighthouse/rank data. |

- **Secondary UX context (anecdotal/editorial):** Indian aggregator critiques (Practo, Apollo 24|7) cite cluttered menus, surprise platform fees at checkout, dropdown/horizontal-scroll slot pickers, and reminders missing dates.
- **Clean-room design responses:** (1) Store doctor name without `Dr.` prefix (never `"Dr. Dr."`); (2) paginated cards (12/page) showing fee, days, live next slot, descriptive `alt`, stable avatars; (3) 100% on-domain booking with weekly/monthly calendar + tappable visual slot grid (Morning/Afternoon/Evening); (4) single responsive DOM tree; (5) `1200×630` PNG OG card, zero `http://` links, explicit **date + time + Booking ID + Token** everywhere.

## 4. Whole-Site Reuse Map (Verified 2026-12-17 via GitHub API & npm)

| Capability | Candidate | Licence | Version / activity | Verdict | Why |
|---|---|---|---|---|---|
| Hosting + runtime + DB | Cloudflare Workers (Static Assets) + D1 | Platform ToS (₹0, no card) | Active (Previews Sep 2026) | **DEPEND** | Commercial-friendly free tier; unlimited static requests; 100k Worker req/day; 500 MB D1 (5M reads / 100k writes/day, errors not bills); 7-day Time Travel; no cold sleep; 100 auto branch preview URLs. |
| SSR + API framework | `hono` (`honojs/hono`) | MIT | `5.0.3` (2026-12-14) | **DEPEND** | Zero deps, Web Standards, Workers-native + Hono JSX SSR. Single syntax for crawlable public HTML & server-RBAC dashboards. Node `>=22.12.0`. |
| ORM & migrations | `drizzle-orm` / `drizzle-kit` | Apache-2.0 / MIT | `0.45.4` / `0.31.11` | **DEPEND** | Typed parameterized SQL for D1, migrations, atomic `db.batch()`, tiny footprint. |
| Validation | `zod` + `@hono/zod-validator` | MIT | `4.6.7` / `0.9.1` | **DEPEND** | Strict server-side schemas for API & SSR forms (compatible peers). |
| CSS (one tool) | `tailwindcss` + `@tailwindcss/vite` | MIT | `4.3.5` (2026-11-06) | **DEPEND** | Custom `@theme` tokens, ~15–25 KB purged CSS, zero runtime JS, avoids stock-Bootstrap look. |
| Icons (one set) | `@tabler/icons` | MIT | `3.59.0` (2026-12-14) | **ADAPT** | Pure MIT, rich medical icons; inline only the ~30–40 used SVGs. |
| Fonts (EN / BN) | `@fontsource-variable/plus-jakarta-sans` & `noto-sans-bengali` | OFL-1.1 | `5.3.1` / `5.3.1` (2026-12-06) | **DEPEND** | Self-hosted (no external tracker), no Reserved Font Name on Plus Jakarta Sans, automatic Bengali `unicode-range` subsetting. |
| Build & CLI | `vite` · `@cloudflare/vite-plugin` · `wrangler` · `typescript` | MIT · MIT · MIT/Apache-2.0 · Apache-2.0 | `8.4.4` · `2.1.1` · `4.175.0` · `7.0.2` | **DEPEND** | Official Workers pipeline. Verify TS 7 plugin compat in Phase 0 (fall back to latest TS 5/6 if needed). |
| Client interactivity | Vanilla TS + Fetch API | Web Standard | Built-in | **BUILD** | <10 KB for slots, calendar, search, queue polling (8–10s, paused on `document.hidden`), drawer, demo fill. |
| Auth / CSRF | Web Crypto (`PBKDF2-SHA-256`, `SHA-256`, `timingSafeEqual`) + D1 sessions | Web Standard | Built-in | **BUILD** | Zero deps; fits Workers. **100k iteration cap** — see §6. |
| PDF slips / receipts | HTML `@media print` + `window.print()` | Web Standard | Built-in | **BUILD** | 0 KB bloat; **accurate Bengali conjunct (যুক্তাক্ষর) shaping**; direct counter printing. |
| Excel export & charts | UTF-8 BOM RFC 4180 CSV + inline SVG bars | Own code | N/A | **BUILD** | Intact Bengali in Excel; escapes leading `= + - @ \t \r`; avoids 200 KB chart lib for 2 bars. |
| Tests (CI) | `vitest` + `@cloudflare/vitest-pool-workers` | MIT | `4.1.12` / `0.23.0` | **DEPEND** | **Superseded in Phase 0** by `vitest@5.1.2` + `@cloudflare/vitest-plugin@1.12.1` (MIT, 2026-12-16) after npm 10.9.8 Arborist crashed on `vitest-pool-workers@0.23.0` peer resolution; see `docs/DECISIONS.md`. |
| Quality gates (CI) | `html-validate` · `@axe-core/cli` · `@lhci/cli` | MIT · MPL-2.0 *(CI only)* · Apache-2.0 | `11.29.0` · `4.14.1` · `0.17.0` | **DEPEND** | `@axe-core/cli` is MPL-2.0 — **CI tool only, never shipped**. |
| Vercel Hobby | `vercel.com` | Commercial ToS | 2026-10-19 | **REJECT** | Bans commercial use (incl. client pitches/paid work); Oct 2026 ToS adds AI model training on Hobby content. |
| GitHub Pages free | `pages.github.com` | GitHub ToS | Active | **REJECT** | Static-only; bans commercial/business use on free tier. |
| InfinityFree (PHP) | `infinityfree.com` | Free ToS | Active | **REJECT** | Mandatory `/aes.js` challenge blocks webhooks (Razorpay/WhatsApp), APIs, cURL, cron; no SSH or PR previews. |
| PHP 8+ / MySQL / Laravel | Brief suggestion (`laravel/laravel` MIT) | PHP / MIT | Active | **REJECT** *(demo)* | No ₹0 Git-push preview host without `/aes.js` or sleep/expiry catches; owner delegated stack choice. Clean SQL schema can port later if needed. |
| React 19 / Next 16 / Astro 7 | `19.3.1` / `16.5.3` / `7.5.2` | MIT | Active | **REJECT** | Heavier hydration/adapter overhead or mixed template syntaxes vs single-syntax Hono JSX SSR. |
| Bootstrap 5 / daisyUI / FullCalendar / Chart.js | `5.3.9` / `5.8.3` / `7.2.0` / `4.6.3` | MIT | Active | **REJECT** | One CSS tool; avoid default Bootstrap look & heavy JS for simple calendars/2 summary bars. |
| htmx / Alpine.js | `2.0.11` (0BSD) / `3.17.6` (MIT) | 0BSD / MIT | Active | **REJECT** | Extra abstraction unneeded beside <10 KB typed vanilla Fetch JS. |
| Lucide / Heroicons | `1.94.0` (ISC) / MIT | ISC / MIT | Active | **REJECT** | Runner-ups; one icon set rule favors pure-MIT `@tabler/icons`. |
| jsPDF / pdf-lib / pdfmake | `4.2.1` / `1.17.1` / `0.3.16` | MIT | `pdf-lib` stale `2024-07-17` | **REJECT** | `pdf-lib` stale; all require large Bengali TTF bundles and suffer Indic conjunct shaping issues. |
| `pocopepe/healthcare-appointment-manager`, `cxyfer/clinic-booking-system` | GitHub | **NONE** | Active 2026 | **REJECT** | No license file in metadata (`reuse-web.md`: no license = REJECT). Never copied. |
| Cloudflare R2 | `developers.cloudflare.com/r2` | Free (card req.) | Active | **REJECT** *(demo)* | Requires payment card to activate. Use ≤512 KB validated uploads or original SVG avatars. |

## 5. Design Direction & WCAG-Verified Seed Tokens (Frozen in Phase 0-D)

- **Owner design inputs (`knowledge/owner-design-inputs.md`):** None supplied as of 2026-12-17. *(If supplied later, keep captures in `/tmp` and mockups in gitignored `design/private-mockups/`; adapt clean-room only.)*
- **Identity:** Calm, crisp neighborhood clinic — **Navy Blue, White, Medical Green**; `≥44×44 px` tap targets; 4/8 px spacing; radii `8 px` (inputs/buttons), `12 px` (cards), `9999 px` (pills); light mode for public & 4 dashboards + **high-contrast dark mode** on `/queue-display` TV screen; `prefers-reduced-motion` and `200%` text zoom supported. Status always pairs color with text/icon.

| Token | Hex | Role | Verified contrast (2026-12-17) |
|---|---|---|---|
| `--color-navy-900` | `#0B2545` | Primary ink, headings, header/sidebar | `15.39:1` on `#FFFFFF` (AAA) |
| `--color-navy-800` | `#133C68` | Secondary CTA, active nav, table header | `11.21:1` on `#FFFFFF` (AAA) |
| `--color-green-700` | `#0E7A57` | Primary CTA, available-slot fill | `5.33:1` on `#FFFFFF` (AA) |
| `--color-green-800` | `#0B6145` | Hover CTA, text on green tint | `7.47:1` white · `7.09:1` `#ECFDF5` (AAA) |
| `--color-green-50` | `#ECFDF5` | Available-slot / success tint | paired with `#0B6145` |
| `--color-surface` | `#F6F9FC` | Page canvas tint | `#0B2545` is `14.56:1` (AAA) |
| `--color-white` | `#FFFFFF` | Cards, forms, modals, header | base |
| `--color-ink-muted` | `#475569` | Secondary labels, captions | `7.58:1` on `#FFFFFF` (AAA) |
| `--color-border` | `#CBD5E1` | **Decorative dividers only** | `1.48:1` (non-essential) |
| `--color-border-ui` | `#64748B` | Input borders, checkboxes, focus frames | `4.76:1` on `#FFFFFF` (UI AA) |
| `--color-error` / `-50` | `#B91C1C` / `#FEF2F2` | Errors, cancelled/rejected badges | `6.47:1` white · `5.91:1` tint |
| `--color-warn` / `-50` | `#92400E` / `#FFFBEB` | Demo Mode banner, pending badges | `6.84:1` on tint |

- **Typography:** `Plus Jakarta Sans` + `Noto Sans Bengali` (`unicode-range`), `tabular-nums` on tokens/times/fees/KPIs, line-height `1.6–1.7` for Bengali copy.

## 6. Known Platform & Legal Caveats

1. **Workers PBKDF2 100k cap:** Hosted Workers rejects PBKDF2 `>100,000` iterations (local `wrangler dev` does not always enforce it). Capped at `100,000` + 16-byte salt + `SESSION_PEPPER` secret + `timingSafeEqual` (below OWASP's `600,000`). **Acceptable for sample-data demo only**; mandatory upgrade (Argon2id/scrypt/managed auth) before any live clinic launch.
2. **D1 daily limits (enforced 2026-09-01):** Account-wide `5M` reads / `100k` writes per day (index updates count as writes; errors until 00:00 UTC instead of billing). Index all FKs/filters, paginate (25/page), pause polling when `document.hidden`.
3. **India DPDP Act 2023 & Rules 2025 (not legal advice):** Notified 13 Nov 2025 (one source: 14 Nov 2025); Consent Managers 13 Nov 2026; **main clinic duties start 13 May 2027** (no small-clinic exemption). Demo holds **no real PII** while showcasing itemized EN/BN consent notice, unticked checkbox, `consent_logs`, and withdrawal UI. Real launch requires counsel review + security/backup/retention/breach controls.
4. **Post-v1 paid fees (money gates):** Razorpay ~2%–2.15% + 18% GST (standard UPI/RuPay often 0% MDR); Meta WhatsApp API India utility ~₹0.115 + 18% GST/msg; TRAI DLT SMS ~₹5,900/yr incl. GST (BSNL ~₹3,540 reported).

## 7. Kill Test (Pre-Written Before Results — Law 4)

Evaluated **30 days after Phase 12 demo launch** (never rewritten after seeing results):
- **Green:** Loads reliably on a mid-range phone during the shopkeeper demo; all 9 modules work end-to-end; concurrent double-booking is blocked live; shopkeeper confirms interest in a live build with real clinic facts/scope → start Post-v1 roadmap.
- **Iterate (max 1 polish chat):** Shopkeeper wants specific workflow/wording tweaks before deciding.
- **Retire:** Shopkeeper declines after 30 days and owner does not keep it as a portfolio showcase → archive repo and delete Worker/D1 deployment.

## 8. Sources Checked (2026-12-17)

- AppFlow @ `6cabdd132690c65ef120f25508c709ea198172a3` — `https://github.com/pabi277/AppFlow`
- Comparables — `https://primediagnosticandpolyclinic.com/index.html` · `https://primediagnosticandpolyclinic.com/services/` · `https://www.apolloclinic.com/` · `https://www.apolloclinic.com/for-patients/find-a-doctor` · `https://www.apolloclinic.com/clinic-locator/india/west-bengal/kolkata/newtown` · `https://www.surakshanet.com/find-a-doctor/` · `https://www.surakshanet.com/doctor/Dr-Debrup-Chakladar-Paediatrician-DOC-24069`
- Bengali phrasing & directories — `https://bengali.abplive.com/brand-wire/book-your-doctor-s-appointment-without-calling-easily-with-the-qdoctor-app-1200540` · `https://in.worldorgs.com/catalog/debra/drug-store/bhunia-medical-polyclinic-sustha-diagnostic-centere` · `https://www.bharatibiz.com/en/bhunia-medical-and-sustha-diagnostic-080019-01662`
- Secondary UX — `https://medium.com/@amanshetty300/redesigning-practo-making-healthcare-booking-less-of-a-headache-271a766eee54` · `https://productgrowth.in/insights/healthtech/appointment-booking/` · `https://www.reddit.com/r/AskIndia/comments/1p3wue4/apollo_247_other_teleconsult_apps_have_become_an/`
- Hosting / D1 / Workers / PBKDF2 / ToS — `https://developers.cloudflare.com/d1/platform/limits/` · `https://developers.cloudflare.com/d1/platform/pricing/` · `https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/` · `https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/` · `https://convika.com/compare/cloudflare-pages-commercial-use/` · `https://github.com/payloadcms/payload/issues/18274` · `https://flaviocopes.com/native-email-password-authentication-cloudflare-workers/` · `https://vercel.com/legal/terms` · `https://forum.infinityfree.com/t/browser-security-system-features-and-limitations/49353` · `https://forum.infinityfree.com/t/api-requests-return-an-aes-js-security-page-instead-of-json/121594`
- DPDP & Post-v1 fees — `https://raqbash.com/blog/healthcare-website-compliance-india` · `https://patientsquare.com/in/blog/dpdp-rules-2025-clinic-timeline/` · `https://www.legalserviceindia.com/Legal-Articles/dpdp-act-2023-and-small-clinics-what-doctors-must-do-with-patient-data-and-consent/` · `https://productgrowth.in/tools/payments/razorpay/` · `https://leadlix.in/blog/whatsapp-business-api-pricing-india` · `https://www.fast2sms.com/dlt-registration` · `https://nexcomm.in/blog/dlt-registration-charges`
- GitHub API & npm registry metadata for every package listed in §4.
