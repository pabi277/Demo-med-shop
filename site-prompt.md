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
- **Git author:** `pabi277 <204871773+pabi277@users.noreply.github.com>` · **Session branch:** `arena/22150bdf-demo-med-shop`
- **Provenance:** AppFlow @ `6cabdd132690c65ef120f25508c709ea198172a3` (webplaybook; reference only — this repo is self-contained; obey THIS repo's `site-rule.md`)

## Rules digest (full rules: `./site-rule.md` in THIS repo)

- Work only on the assigned session branch; never create/switch branches, create a repo, push `main`, force-push, or `reset --hard`; verify identity with `git var` before committing.
- No PR, merge, production deploy, domain purchase, DNS change, paid service, or tracker install without explicit command in chat. Green checks are evidence, not authorization. Merging to `main` deploys.
- Questions: ask less, gate always — GATE items as one Summary batch (≤4) naming the gate; DECIDE-ONCE answers live in `docs/DECISIONS.md` and are **never re-asked**; everything else is researched or logged as a reversible agent decision.
- One phase per chat; its *"Done means"* cell in `docs/ROADMAP.md` is the acceptance test; nothing outside it. Reuse scan before building (`knowledge/reuse-web.md`); licences logged in `docs/DECISIONS.md`.
- Quality gate every push (`knowledge/quality-gates.md`): `drizzle-kit check`, `tsc`, Vite + Tailwind build, Vitest (`5.1.2` + `@cloudflare/vitest-plugin@1.12.1`), internal links, `html-validate`, page-weight budget (≤150 KB), secret grep, plus `@axe-core/cli` & `@lhci/cli` (Phases 0-D / 12). Run the **Visual Pass** (`knowledge/visual-pass.md`) on every UI phase (every ≥7, total ≥40/50).
- **Hard rule (`site-prompt.md`):** Always keep the `Model request: I want a thinking (reasoning) model for this chat.` + `NOTICE (model)` block at the **very top** (first lines) of `site-prompt.md`. Never print the next-chat continuation prompt in chat before merge — print it **only after** the phase PR is merged to `main` (with the merged PR # / merge SHA).
- Demo-only guardrails: clearly labeled sample data, no real PII, `DEMO_MODE`-gated quick-login, safe-demo WhatsApp button, PBKDF2 capped at 100,000 iterations (Workers hard limit), masked public queue (token + initials only).

## State (update at every phase end)

- **Current phase:** **Phase 0-D of 14 — Design Tokens, Component Kit & Bilingual Shell** · status: ✅ done → **Next: Phase 1 — Public Website — Core Pages**. Local gates, axe, Visual Pass, branch preview build, and user-confirmed live preview checks are complete.
- **Session branch:** `arena/22150bdf-demo-med-shop`, based on `53fae013c65080bc8df0f5b7bb0a91b1e43c80a4` · Phase 0-D commits `f25874c` (implementation), `48c8b99` (preview evidence), and `19fc840` (closeout) are pushed to `origin`.
- **Local gates:** `PYTHON=/tmp/bhunia-a11y-venv/bin/python npm run check` passed 2026-12-17 (Drizzle, typecheck, build, 12 tests, HTML/weight/security checks, axe: 0 violations on all four EN/BN routes). Visual Pass: mobile 41/50 and desktop 44/50; evidence in ignored `tmp-visual/`.
- **Phase-closeout CI:** run `50150612342` (green, 56s, `https://github.com/pabi277/Demo-med-shop/actions/runs/50150612342`, push on `arena/22150bdf-demo-med-shop`).
- **Current Phase 0-D Workers preview:** Cloudflare check `Workers Builds: demo-med-shop` succeeded for closeout build `47296406-5c8f-4c4b-be42-6bbd66baf4ca`; dashboard identifies branch preview `arena-22150bdf-demo-med-shop` ([build details](https://dash.cloudflare.com/d72da068e62a908861f3e2614f8d5b7b/workers/services/view/demo-med-shop/production/previews/arena-22150bdf-demo-med-shop/builds/47296406-5c8f-4c4b-be42-6bbd66baf4ca)). On 2026-12-17, the user confirmed the current Cloudflare branch preview works for `/en/`, `/bn/`, both localized specimens, noindex behavior, and `/api/health`. The exact public `workers.dev` URL was not supplied; the sandbox did not make a Cloudflare HTTP request.

- **Last phase record:** `docs/phases/0d-design-tokens.md`
- **Decisions (never re-ask — see `docs/DECISIONS.md`):** Plan **approved** (2026-12-17) · Option A (all 9 core modules, 4 dashboards, shopkeeper demo) · Tier 4 Cloudflare Workers + D1 + Hono 5 JSX SSR + Drizzle + Tailwind v4 (`@tailwindcss/cli@4.3.5`, `@cloudflare/vite-plugin@1.72.2`, `@cloudflare/vitest-plugin@1.12.1` + `vitest@5.1.2`) · Worker project: `demo-med-shop` (with `previews` block in `wrangler.jsonc`) · D1 DB: `bhunia-medical-db` (`8fdbfaa6-767c-4ce3-9e19-b351b4696d34`) · Bilingual `en` + `bn` (`/en/`, `/bn/`) · Analytics: none · Monetization: clinic fees (cash demo in v1, no ads, Razorpay deferred) · Time budget: flexible (14 phases) · Waiver: Law 13 → Tier 4 · Repo: `pabi277/Demo-med-shop` · License: MIT · Site: Bhunia Medical (Demo) · Domain: free `*.workers.dev` now, buy later · Git author: `pabi277 <204871773+pabi277@users.noreply.github.com>`.
- **Mirrors (off unless owner approves):** Sheets: not used · Docs: not used · Drive: not used · Notion: not used · Linear: not used · Vercel: not used.
- **Open items:** Before Phase 3 (auth), owner sets the `SESSION_PEPPER` secret (32+ random bytes) in Cloudflare Worker `demo-med-shop` under **both** **Production** and **Previews Base** (never pasted in chat). Note: the owner also uses the Cloudflare D1 web console on mobile, so whenever a future phase adds a Drizzle migration, regenerate `scripts/d1-console/` via `npm run db:console-sql` so it stays comment-free and paste-safe.

## How to continue

1. Verify `git status`, `git log -n 5 --oneline`, PRs (`gh pr list --state all`), and CI runs (`gh run list --limit 5`) — trust the repo, not memory. Never edit `knowledge/` or `templates/`.
2. Evidence before hypothesis: `file:line` and CI/gate output against the current tree.
3. **Next phase — Phase 1 (Public Website — Core Pages)** belongs in a new chat. Begin by verifying branch/CI/PR state, reading the Phase 1 `Done means` cell, and running the required reuse scan before implementation. Do not start Phase 1 in this Phase 0-D chat.
4. Phase 0-D is complete; its phase record notes that the owner confirmed the current Workers preview routes, noindex behavior, and health. The exact public preview URL was not included in the confirmation; do not invent one.
5. No PR, merge, production deploy, DNS/domain purchase, paid service, or tracker install without explicit owner command. Stop at the merge gate; do not print this continuation prompt in chat until the phase PR is merged to `main`. For Phase 12, complete the security audit + `templates/launch-checklist.md` and stop before any `main`/production action.

Current focus: Phase 0-D is done; stop here and wait for the owner's next phase/merge instruction.
