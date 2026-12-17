# Reuse first — research before you build (web edition)

> The law in one line: **before writing any component, page pattern, or
> script, prove that a verified open-source part doesn't already do it** —
> then record the verdict. This is AppFlow's reuse-first discipline,
> adapted for websites. Time-boxed: the whole-site scan is ~30 minutes in
> the plan chat; per-phase top-ups are minutes. Checked 2026-12-08.

## 1. The five reuse verdicts

| Verdict | Means |
|---|---|
| **DEPEND** | Ship it as a pinned dependency (licence compatible, active, small enough for its job) |
| **ADAPT** | Fork/copy a pattern or snippet under its licence into our code, adapted and credited |
| **STUDY** | Read it to learn the approach, then implement clean-room (behaviour/patterns only — never copied code, text, or assets) |
| **BUILD** | Genuinely no suitable part exists — write it ourselves, smallest possible |
| **REJECT** | Candidate considered and ruled out; **stays listed with the reason** so later chats never re-litigate |

## 2. The reuse scan — whole site, then per phase

Run the whole-site scan in the plan chat; open `docs/RESEARCH.md`'s
"Reuse map" with one row per capability:

| Capability | What to look for | Where |
|---|---|---|
| **Stack tier** | Tier ladder decision (`stack-choice.md`); if Tier 2+, the generator | Registries: npm, GitHub topics |
| **UI / components** | Component patterns or kits matching the design direction: nav, hero, cards, footer, forms, tables | GitHub, open-code component systems (see `web-ui-references` peers in AppFlow's catalogue for taste; web-specific below) |
| **Fonts / icons / images** | Openly licensed fonts (OFL), icon sets (MIT/Apache), images (CC0/Pexels-class terms) — **never** scraped brand assets | Google Fonts (license per family), tabler/lucide/heroicons-class sets, stock sites with clear licences |
| **Forms / tooling** | Static-safe form handling (provider with privacy terms), validators, search (client-side index) | GitHub, provider docs |
| **Quality tooling** | Link checkers, HTML validators, Lighthouse CI, axe | `quality-gates.md` names the defaults |

Per phase (before building any part of it): scan just that part's
capability rows, record verdicts at the top of the phase record's
"Reused" section, and log every shipped licence in `docs/DECISIONS.md`.

## 3. Verification scorecard (apply to every candidate)

1. **Licence** — MIT / Apache-2.0 / BSD / ISC / OFL for content we ship?
   GPL only if the whole site is GPL (license choice is the exit gate's).
   Unclear licence → REJECT (or external-only row).
2. **Activity** — pushed within the last ~12 months? Not archived?
   Open issues answered? Read the repo, don't trust the badge.
3. **Weight** — what does it add to the page? (KB shipped, build time).
   A 200 KB library for a 2 KB need is REJECT.
4. **Trust** — maintainer history, downstream usage, release cadence;
   scripts that phone home or bundle obfuscated code → REJECT.
5. **Fit** — matches the frozen design direction and the tier? Fighting
   the framework is a BUILD signal, not a DEPEND.

Stars are the weakest signal — popularity can be inflated; licence,
activity, and weight decide (same rule as AppFlow's catalogue).

## 4. Studying live sites — clean-room, always

Comparables are for **behavior and structure notes only**:

- Record: what works (load, hierarchy, clarity), what fails (slow,
  confusing, inaccessible, ad-choked), the search phrases they win for —
  dated, linked, with evidence limits.
- **Never** copy their code (view-source is not a licence), text, images,
  logos, or distinctive layout composition. Implement from our notes and
  frozen tokens.
- If a screenshot is kept for reference, keep it local and ignored
  (`design/` in `.gitignore`), never committed; notes survive in
  `docs/RESEARCH.md`.

## 5. Anti-patterns (each one costs a phase if it slips in)

- Building a carousel/nav/accordion from scratch that a 40-line verified
  snippet does.
- Two competing libraries for one job (icon set + another icon set;
  CSS framework + utility kit).
- Copying "inspiration" markup wholesale from a live site.
- Dependencies with no pin, no licence row, no recorded verdict.
- Choosing a CDN-injected script (analytics, widgets) without the
  `security-privacy.md` + analytics GATE.

## 6. What this changes day to day

- Plan chat prices the roadmap on reuse rows, not hours of typing.
- Each phase starts with a 5-minute scan and a "Reused" section.
- `docs/DECISIONS.md` accumulates the licence inventory the launch
  checklist verifies.
- Anything you were about to hand-build gets one honest question first:
  *has this already been solved, freely, and verified?*
