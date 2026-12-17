# Stack choice — zero-build first, graduate only under pressure

> The default answer to "what do we build this with?" is: **plain HTML,
> CSS, and JavaScript** — the web's permanent, dependency-free floor.
> Every step up this ladder costs build time, dependency surface, and
> phone-friendliness. Take a step only when a recorded problem demands it
> (`knowledge/quality-gates.md` numbers or a phase that genuinely cannot
> land otherwise). Checked 2026-12-08.

## The ladder

| Tier | What it is | Choose when | Cost |
|---|---|---|---|
| **1 · Zero-build (default)** | Hand-written `index.html` + CSS + a little JS; multi-page or hash-routed | Brochure, portfolio, guide, landing, docs-with-few-pages — most sites | Nothing. Deploys as-is; works offline; readable by any agent |
| **2 · Static-site generator** | Markdown/content → HTML in CI (Astro, Eleventy, Hugo — pick one, recorded DECIDE-ONCE) | Many pages, repeated structure, content updates by non-coders, blog/docs scale | Node/toolchain in CI only; still no server |
| **3 · App framework + static export** | React/Vue/SvelteKit etc. exported to static files | Truly interactive state that vanilla JS has already failed at (measured, not assumed) | Heavier builds, larger bundles, more audit surface |
| **4 · Backend / database / auth** | Server, API, DB, login, CMS | **Only** with recorded observed need: real user accounts, data that must be private and shared, forms that need processing beyond what Tier 1–2 tools provide | Ops, cost, security, privacy obligations — the whole `security-privacy.md` regime |

AppFlow's sibling rule is law 13 (static-first); this file is how to apply
it honestly instead of as a slogan.

## Decision rules

- **Default = Tier 1.** The plan chat records the tier as DECIDE-ONCE in
  `docs/DECISIONS.md`. "We might need a backend later" is not a reason to
  start higher — later is later, and migration up the ladder from Tier 1
  is cheap; down is not.
- **Graduate on evidence, with numbers.** A phase record that wants Tier
  2+ must cite the failure of Tier 1: page count/complexity that made
  hand-edits error-prone, or a Lighthouse/quality-gate number it could
  not meet, or a feature that vanilla cannot do without unreasonable
  effort. Re-ask is unnecessary — the tier decision changes only via a
  GATE (it is a recorded decide-once).
- **One tool per job.** No CSS framework *and* utility library *and*
  component kit; no two icon sets; no jQuery-era leftovers. Every
  dependency must first pass `knowledge/reuse-web.md` and get a
  DEPEND/ADAPT/STUDY/BUILD/REJECT verdict in `docs/RESEARCH.md`.
- **Tier 2 toolchain default (if you graduate):** Astro (content-driven,
  ships little JS) — Eleventy when zero-JS-by-religion matters; Hugo only
  if build speed on huge sites becomes the measured problem. All three
  are MIT/Apache-class, build in GitHub Actions, and export static files
  to the same hosts as Tier 1. Version-pinned from the official registry;
  the pin and licence land in `docs/DECISIONS.md`.
- **Hosting does not decide the stack.** GitHub Pages, Cloudflare Pages,
  and Netlify all serve Tier 1–3 output (see `hosting-deploy.md`);
  pick the host for cost and simplicity, not fashion.

## Signals you are over-building (stop and record)

- Choosing a stack before the content/IA is drafted.
- Adding state management to display pages.
- A "hello" that needs a build to render one screen.
- Dependencies with no owner, no pin, and no licence row.
- A backend whose first feature is a login wall.

## Sources

- Astro · Eleventy · Hugo official docs and package registries — check
  versions at pin time (recorded per site in `docs/DECISIONS.md`)
- AppFlow `knowledge/open-source-references.md` §8's stack-verdict
  discipline (default, exception, evidence) — mirrored here for the web
- Checked 2026-12-08
