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
- Quality gate every push (`knowledge/quality-gates.md`): `tsc`, Vitest (`4.1.12` + `@cloudflare/vitest-pool-workers@0.23.0`), internal links, `html-validate`, secret grep, plus `@axe-core/cli` & `@lhci/cli`. Run the **Visual Pass** (`knowledge/visual-pass.md`) on every UI phase (every ≥7, total ≥40/50).
- Demo-only guardrails: clearly labeled sample data, no real PII, `DEMO_MODE`-gated quick-login, safe-demo WhatsApp button, PBKDF2 capped at 100,000 iterations (Workers hard limit), masked public queue (token + initials only).

## State (update at every phase end)

- **Current phase:** **Phase 0 of 14 — Bootstrap, Snapshot, D1 Schema & Hello Deploy** · status: 🚧
- **Last CI run:** none yet · tip sha: `6eb8f29` (snapshot)
- **Preview URL:** none yet (being deployed in Phase 0)
- **Last phase record:** none yet
- **Decisions (never re-ask — see `docs/DECISIONS.md`):** Plan **approved** (2026-12-17) · Option A (all 9 core modules, 4 dashboards, shopkeeper demo) · Tier 4 Cloudflare Workers + D1 + Hono 5 JSX SSR + Drizzle + Tailwind v4 · Bilingual `en` + `bn` (`/en/`, `/bn/`) · Analytics: none · Monetization: clinic fees (cash demo in v1, no ads, Razorpay deferred) · Time budget: flexible (14 phases) · Waiver: Law 13 → Tier 4 · Repo: `pabi277/Demo-med-shop` · License: MIT · Site: Bhunia Medical (Demo) · Domain: free `*.workers.dev` now, buy later · Git author: `pabi277 <204871773+pabi277@users.noreply.github.com>`.
- **Mirrors (off unless owner approves):** Sheets: not used · Docs: not used · Drive: not used · Notion: not used · Linear: not used · Vercel: not used.
- **Open items:** Owner completes first-use Cloudflare Workers Builds + D1 setup (₹0, no card) and sets `SESSION_PEPPER` secret.

## How to continue

1. Plan is **approved** (2026-12-17). Before the first commit, confirm the exact commit email for `Pabi277` (never invent one or use an agent email). Verify `git status`, `git log`, PRs, and CI runs — trust the repo, not memory.
2. Evidence before hypothesis: `file:line` and CI/gate output against the current tree.
3. For **Phase 0**: clone `https://github.com/pabi277/AppFlow.git` at `6cabdd132690c65ef120f25508c709ea198172a3` in `/tmp`, copy `webplaybook/knowledge`, `webplaybook/templates`, `knowledge/owner-design-inputs.md`, `knowledge/visual-pass.md`, `knowledge/dedicated-website.md`, `knowledge/pre-launch-security-audit.md`, and `templates/docs-system/PHASE_RECORD.md` into `./knowledge/` and `./templates/` (commit 1: snapshot). Promote `plan/` files into `docs/` + root with exit-gate answers filled, remove `plan/` (commit 2: plan docs). Then execute parts `0.2`–`0.4` (scaffold, Drizzle schema + seed, CI + first preview deploy).
4. For every phase: run the phase's reuse scan first; open `docs/phases/NN-<slug>.md` with *"Reused"* verdicts; implement **only** the current phase; end with ALL of: CI green · Visual Pass green (UI phases) · preview URL live · phase record written (including what the preview shows) · `docs/ROADMAP.md` row updated · this file updated in the same commit · short report (run id, tip sha, preview URL) · **print the next phase's next-chat prompt IN CHAT** · stop at the merge gate.
5. For Phase 12 (launch): complete security audit + `templates/launch-checklist.md`; stop before any `main`/production action.

Start: phase 0 — Bootstrap, Snapshot, D1 Schema & Hello Deploy.
