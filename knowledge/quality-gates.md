# Quality gates — what CI must prove on every push

> The web's "no device" law: a phase is **done when the checks are
> green**, not when someone clicked around once. The preview URL is for
> the owner's eyes — a *look*, not a test the phase waits for. The final
> hands-on pass happens once, at the launch gate. Defaults below run in
> `templates/deploy-pages.yml`; each is replaceable but the **coverage**
> is not. Checked 2026-12-08. One gate is agent-run rather than CI —
> the Visual Pass (§6) — because CI cannot judge how something looks.

## 1. The gate table (every push)

| Risk | Proved by | Tool (default) |
|---|---|---|
| Broken navigation | **Internal link check**: every relative href/src in shipped HTML resolves (and no absolute path breaks the base) | small script in the workflow (same algorithm as AppFlow's link checker: strip code, resolve, `test -f`) — zero deps |
| Invalid markup | HTML validity pass: unclosed tags, duplicate ids, missing alt, bad nesting — the class of bugs that render differently per browser | `npx html-validate` (pinned version, from npm registry in CI) |
| Slow for the audience | **Budgets**: page weight ≤ ~150 KB per page (excl. lazy media), requests ≤ ~30, no render-blocking third parties; Lighthouse performance ≥ 90 on simulated mid-range mobile for key pages | Lighthouse CI (`@lhci/cli`) with committed budgets — start with home + top 2 pages |
| Inaccessible | axe-core violations: **0 serious/critical** on key pages; keyboard-only path through nav and controls; visible focus; contrast ≥ WCAG AA | `@axe-core/cli` (or playwright-axe) on the preview URL in CI |
| Not mobile-ready | Viewport meta present, no horizontal scroll at 360 px (structural check via HTML rules; real scroll = launch gate look) | html-validate rules + manual at launch |
| Mixed content / insecure | All `src`/`href`/`fetch` on HTTPS or relative; no `http://` assets | link-check script flags them |
| Secrets / junk shipped | grep gate: no obvious secrets, `.env` patterns, internal hosts, debug flags in shipped files | grep step in the workflow |
| Licence rot | Every shipped dependency/asset has a licence row in `docs/DECISIONS.md` (checked at launch, not per push) | launch checklist |

## 2. Rules that keep the gate trustworthy

- **The preview is evidence, not proof.** "Looks fine on my phone" is a
  launch-gate check, never a phase gate — the owner's look can happen any
  time but never *replaces* a red check.
- **Budgets are recorded numbers**, committed in the Lighthouse config —
  never invented or moved after a failure without a `DECISIONS.md` entry
  (owner-visible; moving a budget down is a recorded agent decision,
  moving it for a launch is a conversation).
- **No local toolchain required of the owner.** Everything runs in CI on
  a phone-pushable commit; if a check needs a local run, it is documented
  as optional, not required.
- **Tests ride with the part.** A part that ships code without its row of
  this table is not done; its "Done means" cell still rules (the playbook's
  PLAN §5 — `webplaybook/PLAN.md` in AppFlow).

## 3. The one hands-on pass (once, at the launch gate)

CI cannot see what a human feels. Before the production domain points
here, the owner (or owner-supervised agent session) does a short pass on
a real phone:

- Every key page: loads, readable without zooming, taps reachable.
- Keyboard-only: tab through nav, forms, controls; focus always visible.
- Slow network (throttled): nothing essential is client-rendered from a
  cold start on Tier 1.
- Forms (if any): submit, error, success — and the privacy promise
  matches reality.
- Share a link: the card looks right (`discoverability.md`).

Record the date and who did it in the launch phase record. One pass —
not a device-lab; this playbook never claims devices are unnecessary,
only that they are rarely necessary (AppFlow's `fast-quality-no-device`
spirit, in the playbook's root `knowledge/`).

## 4. Community alternatives (verified 2026-12-08 — swap in per the reuse scorecard)

The defaults above are chosen for zero-config CI. If a phase's numbers say
otherwise, these are the vetted substitutes (all active, licence noted):

- **Links:** [lychee](https://github.com/lycheeverse/lychee)
  (Apache-2.0, fast async checker) ·
  [linkinator](https://github.com/JustinBeckwith/linkinator) (MIT, also
  crawls live sites/Markdown)
- **Accessibility:** [pa11y](https://github.com/pa11y/pa11y) (LGPL-3.0 —
  run as a tool, don't vendor) alongside the axe default
- **Performance at scale:** [Lighthouse](https://github.com/GoogleChrome/lighthouse)
  (Apache-2.0, the engine behind the budget default) ·
  [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
  (Apache-2.0, CI runner) ·
  [unlighthouse](https://github.com/harlan-zw/unlighthouse) (MIT, whole-site
  crawl + one dashboard — good for the launch gate look)
- **Browser look in CI (optional, launch phase):**
  [Playwright MCP](https://github.com/microsoft/playwright-mcp) and
  [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  (both Apache-2.0) let an MCP-capable agent screenshot pages and read
  console/network errors — a supplement to the hands-on pass, never a
  replacement for it, and never a per-phase gate (cost/flakiness)
- **Bundled AppFlow plugins** (plain-file ready, verified 2026-12-08):
  the playbook's `plugins/vendor/` ships `addyosmani-accessibility-engineering`,
  `addyosmani-performance-optimization`, and
  `addyosmani-browser-testing-with-devtools` as agent instructions for the
  a11y, budget, and browser-look rows above — see `plugins/registry.md` in
  the playbook.

## 5. What "good enough" means (so nobody moves it)

- 0 broken internal links · 0 serious/critical axe violations ·
  Lighthouse ≥ 90 performance on key pages · budgets green ·
  HTTPS-only · mobile-usable at 360 px.
- **Visual Pass green (§6) on every UI phase** — the phase's UI scored
  ≥7 on each dimension and ≥40/50 overall against the approved design.
- "Delight" beyond the approved design is not a gate; correctness, speed,
  access, honesty, and **craft against the approved design** are.
- Anything not provable in this file is either a launch-gate look or a
  recorded non-goal — never a silent gap.

## 6. Visual-quality gate — the Visual Pass (agent-run, every UI phase)

CI proves correctness; it cannot see what a human feels (§3). But
"delight is not a gate" left a real hole: a consistently ugly site passed
every check above. The Visual Pass closes it **without** pretending CI
can judge beauty — it is deliberately agent-run, not a CI row.

The canonical rubric lives in AppFlow's root `knowledge/visual-pass.md`
(frozen into site repos at `knowledge/visual-pass.md` by the START.md
snapshot): five dimensions scored 1–10 against the phase's approved
design (frozen tokens, reference site, owner mockups) — **pass = every
dimension ≥ 7 and total ≥ 40/50**; fail → the phase is not done, fix and
re-score; scores plus top findings go in `docs/phases/NN-<slug>.md`.
Run it before every UI phase's "Done means" may be claimed, alongside
green CI; the bundled `pbakaus/impeccable` critique skill is the engine
when plugins are loaded; owner taste overrides are recorded in
`docs/DECISIONS.md`. Established 2026-12-17 (reversible on owner
objection).
