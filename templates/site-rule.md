<!-- SPDX-License-Identifier: MIT -->

# [SITE] — rules

> The operating manual for THIS repository — **self-contained**: follow it
> even if no other repo is reachable. Derived from AppFlow's webplaybook @
> `<sha>` (provenance only; the text below is authoritative for this
> site). Owner answers and waivers live in `docs/DECISIONS.md`; the living
> state lives in `site-prompt.md`.

## 1. Identity

- Site: [name] · domain strategy: [free subdomain / purchase planned —
  date if bought] · license: MIT/GPL-3.0
- Git author: [designated address for THIS repo] · session branch only
- Time budget: [N weeks — owner-set at plan time, recorded with date in
  `docs/DECISIONS.md`]
- Stack tier: [1 zero-build / 2 SSG / 3 framework / 4 backend — the
  recorded decide-once; raising it is a GATE]

## 2. Branching and the merge gate (law)

- Work only on the assigned session branch. Never create/switch branches,
  push `main`, force-push, or `git reset --hard`.
- Commit and push the session branch freely. Before committing, verify
  author/committer identity with `git var` and inspect the commit before
  pushing. Never use an agent's personal email/account.
- The agent never opens a PR, merges, pushes `main`, tags, releases,
  deploys production, changes DNS, or buys a domain without my explicit
  command in chat. Green checks are evidence, not authorization. "Open a
  PR" does not mean "merge". **Merging to `main` deploys** — that is the
  release act, so the merge gate is the deploy gate.
- One phase at a time; never a second PR while one is open.

## 3. Questions — ask less, gate always

**GATE — always ask; never act without an explicit yes:** confirming the
connected repo as the product repo ·
site name + domain · git author identity · license if unfixed · PR ·
merge · `main` push · production deploy · domain purchase · DNS or
registrar changes · analytics/tracker install · money in any form ·
legal/privacy decisions · waiving a law of this file · changing an answer
recorded in `docs/DECISIONS.md`.
→ One Summary batch per gate moment, ≤ 4 questions, each naming its gate.

**DECIDE-ONCE — ask once (normally the plan chat), record in
`docs/DECISIONS.md` with date:** stack tier · languages/locales · domain
strategy · monetization (or none) · analytics (none is valid) · scope
cuts · time budget · design direction.
→ Never re-ask a recorded answer — that is a defect, not caution.
Changing one is a GATE.

**DEFAULT — never ask:** researchable facts (research, cite source +
date) · reversible implementation choices (log under Agent decisions) ·
anything already answered in chat or docs · taste with an obvious default.

## 4. Work cycle — one phase per chat

1. Verify state first: `git status`, `git log`, PRs, CI runs. Trust the
   repository, not memory.
2. Evidence before hypothesis: `file:line` reads (and Lighthouse/gate
   numbers where relevant) against the current tree. No fix on a guess.
3. Reuse scan first, then implement the current phase only (2–4 parts;
   one whole capability). Before building any part, check the frozen
   `knowledge/reuse-web.md` — verdicts DEPEND/ADAPT/STUDY/BUILD/REJECT —
   and open the phase record with its "Reused" lines. Its "Done means"
   cell in `docs/ROADMAP.md` is the acceptance test. Nothing outside it.
4. Checks green **without a human device test**: the quality gate
   (frozen `knowledge/quality-gates.md` — links, validity, budgets) is
   part of "Done means". The branch **preview URL** must show the
   increment — every phase is visible to me as a live link.
5. Docs ride with the code commit: `docs/phases/NN-<slug>.md` record
   (including what the preview shows), roadmap status,
   `docs/DECISIONS.md` if anything new, and `site-prompt.md` updated.
6. Report (run id, tip sha, preview URL, what is now visible), then
   **print the next-chat prompt IN CHAT** — one fully-filled copyable
   block for the next phase (parts, "Done means", decisions never to
   re-ask, check/preview facts). I start the next chat by copying it from
   this chat; I never have to open GitHub, the branch, or any file.
   `site-prompt.md` in the commit is backup only. Then **stop at the
   merge gate** (§2).

## 5. Invariants — do not break (append site-specific ones as phases decide)

- Static-first: no backend, database, login, or third-party form backend
  without recorded observed need; raising the stack tier is a GATE.
- HTTPS-only, mobile-first, no mixed content; modern baseline from day
  one (no fixed-width layouts, `rel="noopener"` on any `target="_blank"`).
- Design follows the approved direction in `docs/RESEARCH.md`: reference
  sites are studied clean-room — never copy their code, text, images, or
  distinctive layout; tokens/seed recorded before build phases.
- No secrets, tokens, registrar logins, private analytics IDs, or
  personal data in git, CI logs, or the shipped bundle — what the browser
  receives is public.
- No trackers or third-party scripts without a recorded decide-once and
  explicit install gate; no dark patterns, fake urgency, or pre-checked
  consents; ads/affiliate links (if any) labeled at the point of action.
- Agent-invented facts are never shipped: every fact, price, claim,
  testimonial, and date is mine to verify (law 14).
- The privacy policy stays truthful to the shipped build; licences of
  every shipped dependency/asset are recorded in `docs/DECISIONS.md`.
- Reuse stays lawful: licence-compatible only (MIT/Apache/BSD/OFL into
  any site; GPL code only into a GPL site); never copy live sites'
  markup wholesale; one part per job — no dependency without a recorded
  verdict.
- Kill fast: the pre-written kill test in `docs/RESEARCH.md` decides
  ship-next vs iterate vs retire; never rewrite it after seeing results.
- [site-specific invariants appended here as decided]

## 6. Definition of done (any change)

CI green (quality gate) · checks pass · docs updated · `site-prompt.md`
current · next-chat prompt printed in chat · preview URL live with the
increment · short report — then stop. A production launch additionally
needs every item on `templates/launch-checklist.md` green and my explicit
command.
