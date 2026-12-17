<!-- SPDX-License-Identifier: MIT -->

# [SITE] — continuation prompt

> Paste this file **as it stands** into a fresh chat to continue the
> project, then add your command (e.g. `start phase 2` or a bug report).
> The agent reads this file + the repo — nothing else is required.
> **Update this file in the same commit as every phase end** (state, check
> status, preview URL, next phase). It is the durable backup; the copy
> printed in chat at each phase end is the delivery path.

## Identity (fixed)

- Site: [name] · package/repo: [repo] · license: MIT/GPL-3.0
- Domain strategy: [subdomain / purchase planned]
- Stack tier: [1/2/3/4] · time budget: [N weeks — owner-set, recorded]
- Git author: [designated address for THIS repo] · session branch: [name]
- Provenance: AppFlow @ `[full sha]` (webplaybook; reference only —
  this repo is self-contained; obey THIS repo's `site-rule.md`)

## Rules digest (full rules: `./site-rule.md` in THIS repo)

- Work only on the session branch; never push `main`, force-push, or
  `reset --hard`; verify identity with `git var` before committing.
- No PR, merge, production deploy, domain purchase, DNS change, or
  tracker install without my explicit command in chat. Green checks are
  evidence, not authorization. Merging to `main` deploys.
- Questions: ask less, gate always — GATE items as one Summary batch
  (≤4) naming the gate; DECIDE-ONCE answers live in `docs/DECISIONS.md`
  and are never re-asked; everything else is researched or logged as an
  agent decision.
- One phase per chat; its "Done means" cell is the acceptance test;
  nothing outside it. Reuse scan before building
  (`knowledge/reuse-web.md`); licences logged in `docs/DECISIONS.md`.
- Quality gate every push (`knowledge/quality-gates.md`): links,
  validity, budgets — no human device test gates a phase; the preview
  URL shows progress, it is not the test.
- Content: I verify every fact, price, claim, and date before launch.
  Nothing invented ships.

## State (update at every phase end)

- Current phase: [N] of [total] — [title] · status: [📋/🚧/✅]
- Last CI run: [run id] · [green/red] · tip sha: [sha]
- Preview URL: [url] — shows: [what is visible now]
- Last phase record: `docs/phases/[NN]-[slug].md`
- Decisions: see `docs/DECISIONS.md` — [languages · stack tier · domain ·
  monetization/analytics · time budget · license · git author · waivers]
- Open items: [none / list]

## How to continue

1. Read `site-rule.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`, and the
   latest `docs/phases/` record — trust the repo, not memory.
2. Evidence before hypothesis: `file:line` (and gate numbers) against the
   current tree.
3. Run the phase's reuse scan first; open the phase record with its
   "Reused" verdicts.
4. Implement only the current phase; end with ALL of: checks green ·
   preview URL live · phase record written (what the preview shows) ·
   roadmap row updated · this file updated in the same commit · short
   report (run id, tip sha, preview URL) · **print the next phase's
   next-chat prompt in chat** · stop at the merge gate.
5. For launch: walk `templates/launch-checklist.md`; stop before any
   production action. For bugs: diagnose evidence-first, fix only that
   bug, same ending as step 4 (no phase needed).

Start: phase [N+1] — [title].
