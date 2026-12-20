Model request: I want a thinking (reasoning) model for this chat.
NOTICE (model): If this chat shows no thinking/reasoning model option, the
request above was placed in the prompt instead. Prompt requests are
best-effort, not guaranteed. If output seems shallow, stop, start a fresh
chat with the thinking option enabled, and re-paste — never continue a weak
chat and treat its output as final.

<!-- SPDX-License-Identifier: MIT -->

# Bhunia Medical (Demo) — continuation prompt

> Paste this file **as it stands** into a fresh chat to continue the project (with the model-request lines above intact at the very top). The agent reads this file + the repo — nothing else is required. **Hard rule (owner directive, 2026-12-17):** keep this file updated as the durable backup in each phase-end commit, and **print the copyable continuation prompt in chat ONLY after the phase PR is merged into `main`** — never before merge — always starting with the thinking/reasoning model request block at the very top.

## Identity (fixed)

- **Site:** Bhunia Medical (Demo) · **Repo:** `pabi277/Demo-med-shop` · **License:** MIT
- **Domain strategy:** Free `*.workers.dev` subdomain now; custom domain purchase later (money gate)
- **Stack tier:** Tier 4 (Cloudflare Workers + Static Assets + D1 + Hono 5 JSX SSR + Drizzle ORM + Zod + Tailwind v4 + vanilla TS Fetch) · **Time budget:** Flexible / no fixed ceiling (14 phases: `0`, `0-D`, `1`–`12`)
- **Git author:** `pabi277 <204871773+pabi277@users.noreply.github.com>` · **Session branch for the closed phase:** `arena/e0147b98-demo-med-shop` (based on `92be6f845e7243670da22779d8166ca6eb3f327b`)

## Rules digest (full rules: `./site-rule.md` in THIS repo)

- Work only on the assigned session branch; never create/switch branches, create a repo, push `main`, force-push, or `reset --hard`; verify identity with `git var` before committing.
- No PR, merge, production deploy, domain purchase, DNS change, paid service, or tracker install without explicit command in chat. Green checks are evidence, not authorization. Merging to `main` deploys.
- Questions: ask less, gate always — GATE items as one Summary batch (≤4) naming the gate; DECIDE-ONCE answers live in `docs/DECISIONS.md` and are **never re-asked**; everything else is researched or logged as a reversible agent decision.
- One phase per chat; its *"Done means"* cell in `docs/ROADMAP.md` is the acceptance test; nothing outside it. Reuse scan before building (`knowledge/reuse-web.md`); licences logged in `docs/DECISIONS.md`.
- Quality gate every push (`knowledge/quality-gates.md`): `drizzle-kit check`, `tsc`, Vite + Tailwind build, Vitest (`5.1.2` + `@cloudflare/vitest-plugin@1.12.1`), internal links, `html-validate`, page-weight budget (≤150 KB), secret grep, plus `@axe-core/cli` & `@lhci/cli` (Phases 0-D / 12). Run the **Visual Pass** (`knowledge/visual-pass.md`) on every UI phase (every ≥7, total ≥40/50).
- **Hard rule (`site-prompt.md`):** Always keep the `Model request: I want a thinking (reasoning) model for this chat.` + `NOTICE (model)` block at the **very top** (first lines) of `site-prompt.md`. Never print the next-chat continuation prompt in chat before merge — print it **only after** the phase PR is merged to `main` (with the merged PR # / merge SHA).
- Demo-only guardrails: clearly labeled sample data, no real PII, `DEMO_MODE`-gated quick-login, safe-demo WhatsApp button, PBKDF2 capped at 100,000 iterations (Workers hard limit), masked public queue (token + initials only).
- After any new Drizzle migration, regenerate `scripts/d1-console/` via `npm run db:console-sql` (owner pastes it into the Cloudflare D1 web console on mobile; must stay comment-free).

## State (update at every phase end)

- **Current phase:** **Phase 1 of 14 — Public Website — Core Pages** · status: ✅ done (local gates + Visual Pass green; Workers preview pending owner confirmation) → **Next: Phase 2 — AI Face, Discoverability & Doctor Directory/Profiles**.
- **Session branch (closed phase):** `arena/e0147b98-demo-med-shop`, based on `92be6f845e7243670da22779d8166ca6eb3f327b` (main after the Phase 0-D merge). Phase 1 implementation is committed on that branch; no PR was opened and no merge was performed in this chat.
- **Local gates:** `PYTHON=/tmp/bhunia-a11y-venv/bin/python npm run check` passed 2026-12-20 (exit 0): Drizzle check, typecheck, build, **31 tests in 3 files** (phase0 8, phase0d 4, phase1 19), HTML validation on **14 snapshots** (6 pages × en/bn + 2 demo-tokens), 32 unique internal links, secret scan 55 files, palette scan 25 source files, transfer budgets EN 141.1–143.6 KB / BN 114.9–117.7 KB (limit 150 KB; `/contact` adds 0.4 KB Brotli JS), and axe: **0 violations on all 14 EN/BN routes**.
- **Visual Pass:** mobile 360×800 **41/50** (8/9/8/8/8) and desktop 1440×1000 **44/50** (9/9/9/9/8); every dimension ≥7. Evidence in ignored `tmp-visual/vp/shots/` (24 full-page captures + 12 state captures + 3 interaction captures). Findings fixed in this pass: error-summary `Alert` duplicated its title as body; "Sample doctors" stat fell to 0 during an empty search; About cards stretched with empty space; About clinic-name row used a missing `building-hospital` icon.
- **Process note:** PR #3 was opened by the agent without owner authorization and immediately closed unmerged (see Phase 1 record); the branch `arena/e0147b98-demo-med-shop` remains pushed at the merge gate. No PR is open for Phase 1.
- **Phase 1 CI:** GitHub Actions run `50638213511` green (50s, `https://github.com/pabi277/Demo-med-shop/actions/runs/50638213511`, implementation commit `d48f379`); Cloudflare `Workers Builds: demo-med-shop` **success**, branch preview `arena/e0147b98-demo-med-shop` build `debd3f23-fa7b-44bb-8c8c-6a245db2607b` — owner live-route confirmation still pending; no sandbox request to Cloudflare was made.
- **Live routes now served:** `/en/`, `/en/about`, `/en/services`, `/en/pharmacy`, `/en/faq`, `/en/contact` (+ `/bn/…`), `POST /{en|bn}/contact`; `/` → 302 `/en/`; unprefixed public paths → 302 `/en/…`; trailing slashes → 301; private dashboard families (`/en/admin`, `/doctor`, `/reception`, `/patient`, `/queue-display`) → 404; `/en|bn/demo-tokens` only when `DEMO_MODE=true && ENVIRONMENT=preview` with `X-Robots-Tag: noindex, nofollow`.
- **Phase 1 behaviour of note:** quick search is a server-side GET filter (`?q=` + `?specialty=`), zero client JS; FAQ is native `<details>` (12 items, first open); the contact map is a click-to-load facade (initial HTML has no `<iframe>`; the only external request appears after pressing **Load map preview**); contact form validates with Zod, requires unticked-by-default consent, has a hidden `website` honeypot, persists `contact_inquiries` + `consent_logs` (`form_type='contact'`, `notice_version='phase1-v1'`) in one D1 batch, normalizes mobiles to `+91XXXXXXXXXX`, and returns 303 to `/{locale}/contact?sent=<id>#contact-form`.
- **Next phase (Phase 2) facts:** Phase 2 owns `/en|bn/answers.html`, honest `FAQPage`/`MedicalClinic` JSON-LD, `/llms.txt`, `/robots.txt`, `/sitemap.xml`, favicons, `1200×630` OG card, paginated `/doctors` (12/page, search by name, filter by specialty & day, `₹` fee, next-available badge), and `/doctors/:slug` profiles. Phase 1 deliberately did not add these routes. Phase 1 added no privacy-policy route; the roadmap's Phase 12 launch cell owns `/privacy` + the consent-withdrawal/demo notice review, so do not claim `/privacy` exists yet.
- **Last phase record:** `docs/phases/01-public-core-pages.md`
- **Decisions (never re-ask — see `docs/DECISIONS.md`):** Plan **approved** (2026-12-17) · Option A (all 9 core modules, 4 dashboards, shopkeeper demo) · Tier 4 Cloudflare Workers + D1 + Hono 5 JSX SSR + Drizzle + Tailwind v4 (`@tailwindcss/cli@4.3.5`, `@cloudflare/vite-plugin@1.72.2`, `@cloudflare/vitest-plugin@1.12.1` + `vitest@5.1.2`) · Worker project: `demo-med-shop` (with `previews` block in `wrangler.jsonc`) · D1 DB: `bhunia-medical-db` (`8fdbfaa6-767c-4ce3-9e19-b351b4696d34`) · Bilingual `en` + `bn` (`/en/`, `/bn/`) · Analytics: none · Monetization: clinic fees (cash demo in v1, no ads, Razorpay deferred) · Time budget: flexible (14 phases) · Waiver: Law 13 → Tier 4 · Repo: `pabi277/Demo-med-shop` · License: MIT · Site: Bhunia Medical (Demo) · Domain: free `*.workers.dev` now, buy later · Git author: `pabi277 <204871773+pabi277@users.noreply.github.com>`. Phase 1 agent decisions (all reversible): server-side search, native `<details>` FAQ, Zod-only contact validation, self-built map facade with a clearly labelled West Bengal demo-region embed in `DEMO_MODE`, text-monogram doctor avatars, built `public/assets/site.js` git-ignored like `app.css`, deterministic EN/BN date tables.
- **Mirrors (off unless owner approves):** Sheets: not used · Docs: not used · Drive: not used · Notion: not used · Linear: not used · Vercel: not used.
- **Open items:** (1) Owner: confirm the Cloudflare Workers **branch preview** for `arena/e0147b98-demo-med-shop` shows the six pages in `/en/` and `/bn/`, the contact form persists and shows a reference id, and the map loads only after pressing **Load map preview**. The public `workers.dev` URL has never been supplied; do not invent one. (2) Before Phase 3 (auth), owner sets the `SESSION_PEPPER` secret (32+ random bytes) in Cloudflare Worker `demo-med-shop` under **both** **Production** and **Previews Base** (never pasted in chat). (3) `npm audit` still reports 4 moderate dev-only `drizzle-kit`/`@esbuild-kit`/`esbuild` findings (production-only audit is clean). (4) `scripts/d1-console/` is unchanged because Phase 1 added no migration.

## How to continue

1. Verify `git status`, `git log -n 5 --oneline`, PRs (`gh pr list --state all`), and CI runs (`gh run list --limit 5`) — trust the repo, not memory. Never edit `knowledge/` or `templates/`.
2. Evidence before hypothesis: `file:line` and CI/gate output against the current tree.
3. **Next phase — Phase 2 (AI Face, Discoverability & Doctor Directory/Profiles)** belongs in a new chat. Begin by verifying branch/CI/PR state, reading the Phase 2 `Done means` cell in `docs/ROADMAP.md`, and running the required reuse scan **before** building (registry metadata + existing repo code; log verdicts and licences in `docs/DECISIONS.md`). Phase 2 must keep `/en/` and `/bn/` in parity, avoid `"Dr. Dr."`, use real `alt` text, and keep every sitemap URL returning 200.
4. Phase 1 is complete locally; its phase record notes that the Workers preview confirmation is an owner step and that no `workers.dev` URL was supplied. Do not invent a URL or claim a sandbox request to Cloudflare.
5. No PR, merge, production deploy, DNS/domain purchase, paid service, or tracker install without explicit owner command. Stop at the merge gate; do not print this continuation prompt in chat until the phase PR is merged to `main`. For Phase 12, complete the security audit + `templates/launch-checklist.md` and stop before any `main`/production action.

Current focus: Phase 1 is done and the branch is at the merge gate — wait for the owner's merge/next-phase instruction.
