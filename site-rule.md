<!-- SPDX-License-Identifier: MIT -->

# Bhunia Medical (Demo) — rules

> The operating manual for THIS repository — **self-contained**: follow it even if no other repo is reachable. Derived from AppFlow's webplaybook @ `6cabdd132690c65ef120f25508c709ea198172a3` (provenance only; the text below is authoritative for this site). Owner answers and waivers live in `docs/DECISIONS.md`; the living state lives in `site-prompt.md`.

## 1. Identity

- **Site:** Bhunia Medical (displayed as Bhunia Medical (Demo) while `DEMO_MODE=true`) · **Repository:** `pabi277/Demo-med-shop` (confirmed 2026-12-17)
- **Domain strategy:** Free `*.workers.dev` subdomain now; custom domain purchase later as its own money gate (confirmed 2026-12-17)
- **License:** MIT (confirmed 2026-12-17)
- **Git author:** `pabi277 <204871773+pabi277@users.noreply.github.com>` · session branch only
- **Time budget:** Flexible / no fixed ceiling (owner-set 2026-12-17; 14 phases: `0`, `0-D`, `1`–`12`; recorded in `docs/DECISIONS.md`)
- **Stack tier:** **Tier 4 (backend / D1 SQL DB / auth)** — Cloudflare Workers (Static Assets) + D1 + Hono 5 JSX SSR + Drizzle ORM + Zod + Tailwind CSS v4 + vanilla TS Fetch (waives static-first default with recorded need; changing tier/stack is a **GATE**)
- **Languages:** Bilingual `en` + `bn` (`/en/...`, `/bn/...`) · **Analytics:** None

## 2. Branching and the merge gate (law)

- Work only on the assigned session branch. Never create/switch branches, push `main`, force-push, or `git reset --hard`. Never create a new repository.
- Commit and push the session branch freely. Before committing, verify author/committer identity with `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` and inspect the commit before pushing. Never use an agent's personal email/account.
- Never open a PR, merge, push `main`, tag, release, deploy production, change DNS, or buy a domain without the owner's explicit command in chat. Green checks are evidence, not authorization. *"Open a PR"* does not mean *"merge"*. **Merging to `main` deploys** — the merge gate is the deploy gate.
- One phase at a time; never a second PR while one is open.

## 3. Questions — ask less, gate always

**GATE — always ask; never act without an explicit yes:** confirming the connected repo · site name + domain · git author identity · license if unfixed · PR · merge · `main` push · production deploy · domain purchase · DNS/registrar changes · analytics/tracker install · money in any form (paid hosting, R2/card, Razorpay, WhatsApp API, TRAI DLT SMS) · legal/privacy decisions (including disabling `DEMO_MODE` for real patient data) · waiving any law of this file · changing any answer recorded in `docs/DECISIONS.md`.
→ One Summary batch per gate moment, ≤ 4 questions, each naming its gate.

**DECIDE-ONCE — already recorded in `docs/DECISIONS.md`:** stack tier · languages/locales · domain strategy · monetization · analytics · scope cuts · time budget · design direction.
→ Never re-ask a recorded answer — that is a defect, not caution. Changing one is a **GATE**.

**DEFAULT — never ask:** researchable facts (research, cite source + date) · reversible implementation choices (log under Agent decisions) · anything already answered in chat or docs · taste with an obvious default.

## 4. Work cycle — one phase per chat

1. Verify state first: `git status`, `git log`, PRs, CI runs. Trust the repository, not memory.
2. Evidence before hypothesis: `file:line` reads and CI/gate numbers against the current tree. No fix on a guess.
3. Reuse scan first, then implement the current phase only (3–4 parts; one whole capability). Check `knowledge/reuse-web.md` (verdicts DEPEND/ADAPT/STUDY/BUILD/REJECT) and open `docs/phases/NN-<slug>.md` with its *"Reused"* lines. `docs/ROADMAP.md`'s *"Done means"* cell is the acceptance test. Nothing outside it.
4. Checks green **without a human device test**: CI quality gate (`knowledge/quality-gates.md` — `tsc`, Vitest + D1 integration/concurrency/RBAC tests, internal links, `html-validate`, secret grep, plus `@axe-core/cli` & `@lhci/cli` where wired) **and** the **Visual Pass** (`knowledge/visual-pass.md` — every UI phase scored 1–10 on 5 dimensions; pass = every ≥7 and total ≥40/50; fail → fix, re-score). The branch **preview URL** must show the phase's increment.
5. Docs ride with the code commit: `docs/phases/NN-<slug>.md` (including what the preview shows & Visual Pass scores), `docs/ROADMAP.md` status, `docs/DECISIONS.md` if anything new, and `site-prompt.md` updated as the durable backup (always starting at the very top with the thinking/reasoning model request block).
6. Report (run id, tip sha, preview URL, what is now visible) and **stop at the merge gate** (§2). **Hard rule (owner directive, 2026-12-17):** do **NOT** print the next-chat `site-prompt.md` continuation prompt in chat before merge. Print the fully-filled copyable next-chat prompt in chat **ONLY after** the phase PR has been merged into `main` (including the merged PR number / merge SHA, with the thinking/reasoning model request block at the very top — first lines — of the prompt, matching AppFlow's first prompt).

## 5. Invariants — do not break

- **Core playbook laws (14 laws):**
  1. Discuss → decide → build; no edit before permission.
  2. Diagnose first; evidence before proposals.
  3. Ship inside the owner's recorded time budget (flexible, 14 phases).
  4. Kill fast: the pre-written kill test in `docs/RESEARCH.md` (30 days post-Phase 12) decides proceed vs iterate vs retire; never rewrite it after seeing results.
  5. One repo per site; genuinely distinct, useful property.
  6. Modern baseline: HTTPS-only, responsive at 360 px, fast on mid-range mobile, keyboard-accessible, no mixed content, `rel="noopener noreferrer"` on any `target="_blank"`.
  7. Before launch, state who runs it, contact path, licences (`docs/DECISIONS.md`), and a truthful privacy policy.
  8. Privacy is honest: disclose real data flows; consent before non-essential cookies/trackers; no pre-checked boxes; withdrawal works if claimed.
  9. Respectful by design: no dark patterns, fake urgency, forced notifications, or surprise interstitials.
  10. Crown jewels protected: no bought links, PBNs, fake reviews, or cloaking.
  11. CI is the machine: nothing goes live without green checks on the deploy commit.
  12. Docs ride with code (`docs/DECISIONS.md`, `docs/ROADMAP.md`, phase records).
  13. Static-first **waived for Tier 4** with recorded need (4 dashboards, concurrent booking lock, live queue); keep public pages lightweight SSR HTML and add no unnecessary backend services.
  14. Content accuracy is the human's job: never ship invented real facts, prices, testimonials, ratings, or clinic credentials.
- **Site-specific invariants (Bhunia Medical Demo):**
  - **No secrets or personal data in git/logs/bundle:** `SESSION_PEPPER`, API tokens, passwords, and real PII stay out of the repo, CI logs, and client JS.
  - **Double-booking is impossible at the DB layer:** Enforced via D1 partial `UNIQUE` index on active `(doctor_id, appointment_date, slot_time)` + atomic `db.batch()`, never JS-only checks.
  - **Server-side RBAC & CSRF on every protected/mutating route:** Never trust client-supplied role, user id, price, or status. Verify ownership on every doctor/patient read/write (IDOR protection). Parameterized Drizzle queries only; escape all untrusted HTML and CSV formula prefixes (`= + - @ \t \r`).
  - **Public queue privacy:** `/en/queue`, `/bn/queue`, `/queue-display`, and their APIs expose **token number + initials only** — never full patient names, phone numbers, or clinical reasons.
  - **Demo Mode boundary:** While `DEMO_MODE=true`, show a clear EN/BN banner warning not to enter real patient data, keep the WhatsApp button safe-demo (no messaging real numbers), and keep one-click demo role login strictly gated behind `env.DEMO_MODE === 'true'`.
  - **Workers PBKDF2 100k ceiling:** Keep password hashing at `100,000` iterations of Web Crypto `PBKDF2-SHA-256` (versioned format) for Cloudflare Workers compatibility; **never** launch to real clinic patients without upgrading auth and passing a full DPDP Rules 2025 legal/security review.
  - **D1 free-tier hygiene:** Index all FK/filter columns, paginate admin lists (25/page), avoid `SELECT *` full scans, and pause queue polling when `document.hidden` is true.
  - **Bilingual parity & clean-room design:** Every public screen and user-facing label supports `en` and `bn`; follow the frozen Navy/White/Green tokens and single-tool choices (Tailwind v4, `@tabler/icons`, Hono JSX); never copy code/text/images/layout from comparables; never render `"Dr. Dr."` or expiring external image URLs.
  - **Two-face site preserved:** Keep `/en/answers.html`, `/bn/answers.html`, and `/llms.txt` synchronized with the human face's real facts; add `noindex` on private/auth/print/display routes.
  - **Reuse & licences stay lawful:** Licence-compatible dependencies only; MPL-2.0 (`@axe-core/cli`) runs in CI only and is never shipped.

## 6. Definition of done (any change)

CI green (quality gate + tests) · Visual Pass green (UI phases: every ≥7, total ≥40/50) · preview URL live showing the increment · docs updated (`docs/phases/NN-<slug>.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`) · `site-prompt.md` updated in the same commit (starting at the very top with the thinking/reasoning model request block) · short report · stopped at the merge gate (**do not** print the next-chat `site-prompt.md` in chat yet) · **after** the owner commands merge and the PR merges to `main`, print the updated copyable `site-prompt.md` (with the thinking/reasoning model request at the very top) in chat. Production launch additionally requires `templates/launch-checklist.md` green, security audit complete (0 open Critical/High), and the owner's explicit command.
