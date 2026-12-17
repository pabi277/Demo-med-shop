<!-- SPDX-License-Identifier: MIT -->

# Bhunia Medical (Demo) — continuation prompt

> Paste this file **as it stands** into a fresh chat to continue the project, then add your command (e.g. `start phase 0` or a bug report). The agent reads this file + the repo — nothing else is required. **Update this file in the same commit as every phase end** (state, check status, preview URL, next phase). It is the durable backup; the copy printed in chat at each phase end is the delivery path.

## Identity (fixed)

- **Site:** Bhunia Medical (Demo) · **Repo:** `pabi277/Demo-med-shop` · **License:** MIT
- **Domain strategy:** Free `*.workers.dev` subdomain now; custom domain purchase later (money gate)
- **Stack tier:** Tier 4 (Cloudflare Workers + Static Assets + D1 + Hono 5 JSX SSR + Drizzle ORM + Zod + Tailwind v4 + vanilla TS Fetch) · **Time budget:** Flexible / no fixed ceiling (14 phases: `0`, `0-D`, `1`–`12`)
- **Git author:** `pabi277 <204871773+pabi277@users.noreply.github.com>` · **Session branch:** `arena/40a68095-demo-med-shop`
- **Provenance:** AppFlow @ `6cabdd132690c65ef120f25508c709ea198172a3` (webplaybook; reference only — this repo is self-contained; obey THIS repo's `site-rule.md`)

## Rules digest (full rules: `./site-rule.md` in THIS repo)

- Work only on the assigned session branch; never create/switch branches, create a repo, push `main`, force-push, or `reset --hard`; verify identity with `git var` before committing.
- No PR, merge, production deploy, domain purchase, DNS change, paid service, or tracker install without explicit command in chat. Green checks are evidence, not authorization. Merging to `main` deploys.
- Questions: ask less, gate always — GATE items as one Summary batch (≤4) naming the gate; DECIDE-ONCE answers live in `docs/DECISIONS.md` and are **never re-asked**; everything else is researched or logged as a reversible agent decision.
- One phase per chat; its *"Done means"* cell in `docs/ROADMAP.md` is the acceptance test; nothing outside it. Reuse scan before building (`knowledge/reuse-web.md`); licences logged in `docs/DECISIONS.md`.
- Quality gate every push (`knowledge/quality-gates.md`): `drizzle-kit check`, `tsc`, Vite + Tailwind build, Vitest (`5.1.2` + `@cloudflare/vitest-plugin@1.12.1`), internal links, `html-validate`, page-weight budget (≤150 KB), secret grep, plus `@axe-core/cli` & `@lhci/cli` (Phases 0-D / 12). Run the **Visual Pass** (`knowledge/visual-pass.md`) on every UI phase (every ≥7, total ≥40/50).
- Demo-only guardrails: clearly labeled sample data, no real PII, `DEMO_MODE`-gated quick-login, safe-demo WhatsApp button, PBKDF2 capped at 100,000 iterations (Workers hard limit), masked public queue (token + initials only).

## State (update at every phase end)

- **Current phase:** **Phase 0 of 14 — Bootstrap, Snapshot, D1 Schema & Hello Deploy** · status: 🚧 *(code, 16-table D1 schema/seed, CI & Arena live preview complete; awaiting owner's 4-step Cloudflare Workers Builds + D1 connection for the permanent `*.workers.dev` preview URL)*
- **Last CI run:** `50128797216` (green, 30s, `https://github.com/pabi277/Demo-med-shop/actions/runs/50128797216`) · code tip sha: `3e099ec2c376077496624ae178535dd48fa9c4af`
- **Preview URL:** **`https://arena-40a68095-demo-med-shop-demo-med-shop.pabit2649.workers.dev/`** (live Cloudflare Worker `demo-med-shop` Preview — `/en/`, `/bn/`, `/robots.txt`, `/api/health` verified 2026-12-17 with `db.connected: true`, currently `0 / 16` tables pending D1 Console paste of `scripts/d1-console/01-schema.sql` & `02-seed.sql`) · Arena session preview (`Website`, port `4173`) also seeded locally.
- **Last phase record:** `docs/phases/00-bootstrap.md`
- **Decisions (never re-ask — see `docs/DECISIONS.md`):** Plan **approved** (2026-12-17) · Option A (all 9 core modules, 4 dashboards, shopkeeper demo) · Tier 4 Cloudflare Workers + D1 + Hono 5 JSX SSR + Drizzle + Tailwind v4 (`@tailwindcss/cli@4.3.5`, `@cloudflare/vite-plugin@1.72.2`, `@cloudflare/vitest-plugin@1.12.1` + `vitest@5.1.2`) · Bilingual `en` + `bn` (`/en/`, `/bn/`) · Analytics: none · Monetization: clinic fees (cash demo in v1, no ads, Razorpay deferred) · Time budget: flexible (14 phases) · Waiver: Law 13 → Tier 4 · Repo: `pabi277/Demo-med-shop` · License: MIT · Site: Bhunia Medical (Demo) · Domain: free `*.workers.dev` now, buy later · Git author: `pabi277 <204871773+pabi277@users.noreply.github.com>` · Cloudflare setup: owner connects after Phase 0 build/CI verification.
- **Mirrors (off unless owner approves):** Sheets: not used · Docs: not used · Drive: not used · Notion: not used · Linear: not used · Vercel: not used.
- **Open items:** Confirm the Cloudflare Workers Preview build URL for `arena/40a68095-demo-med-shop` (from `demo-med-shop` → Deployments / Previews), apply `drizzle/0000_initial_schema.sql` once on remote D1 `bhunia-medical-db` (via D1 Console or `npx wrangler d1 migrations apply DB --remote`), and set the `SESSION_PEPPER` secret in both Production and Previews Base (never pasted in chat) ahead of Phase 3.

## How to continue

1. Verify `git status`, `git log -n 5 --oneline`, PRs (`gh pr list --state all`), and CI runs (`gh run list --limit 5`) — trust the repo, not memory. Never edit `knowledge/` or `templates/`.
2. Evidence before hypothesis: `file:line` and CI/gate output against the current tree.
3. **Finishing Phase 0 (before Phase 0-D):** Once the owner finishes the 4-step Cloudflare setup and shares the D1 `database_id` (or confirms Workers Builds preview URL), replace the placeholder `00000000-0000-0000-0000-000000000000` in `wrangler.jsonc`, push to `arena/40a68095-demo-med-shop`, verify the `*.workers.dev` preview URL (`/en/`, `/bn/`, `/api/health`), and flip Phase 0 to ✅ in `docs/ROADMAP.md`, `docs/phases/00-bootstrap.md`, and this file. *(If the owner says to proceed with Phase 0-D using Arena preview first, confirm and proceed.)*
4. **Next phase — Phase 0-D (Design Tokens, Component Kit & Bilingual Shell):** Freeze Navy/White/Green `@theme` tokens, install & self-host `@fontsource-variable/plus-jakarta-sans@5.3.1` + `@fontsource-variable/noto-sans-bengali@5.3.1`, build inline `@tabler/icons@3.59.0` subset helper, EN/BN dictionary loader + `hreflang`/canonical, shared Hono JSX primitives (header/mobile drawer, Demo banner, `EN | বাংলা` toggle, footer, buttons, badges, cards, inputs, tables, alerts, loading/empty/error states, safe-demo WhatsApp button), and preview-only `/demo-tokens` specimen. Run the reuse scan first, write `docs/phases/0d-design-tokens.md`, pass CI + `@axe-core/cli` (0 serious/critical) + Visual Pass (every ≥7, total ≥40/50), update `docs/ROADMAP.md` & `site-prompt.md`, print the next-chat prompt in chat, and stop at the merge gate.
5. For Phase 12 (launch): complete security audit + `templates/launch-checklist.md`; stop before any `main`/production action.

Start: finish Phase 0 Cloudflare preview link (paste `database_id` and `*.workers.dev` preview URL), or say `start phase 0-D`.
