<!-- SPDX-License-Identifier: MIT -->

# [SITE_NAME]

Bootstrapped from AppFlow @ <sha> on <date> (webplaybook)

One line: what this site is and who it is for.

## What it does

- Page/section 1 — the job it finishes for the visitor
- Page/section 2
- (delete what the v1 roadmap did not build)

## Stack and structure

- Tier: [1 zero-build / 2 SSG / 3 framework] — [tool if Tier 2+, pinned]
- Layout: `index.html` + `styles/` + `scripts/` (adjust to reality)
- Plan docs: `docs/` (RESEARCH · ROADMAP · DECISIONS · phases/)
- Rules: `site-rule.md` · state: `site-prompt.md`

## Checks and deploys

- Every push runs the quality gate: internal links, HTML validity,
  performance/accessibility budgets (`knowledge/quality-gates.md`).
- `main` deploys (`.github/workflows/deploy-pages.yml`); preview
  deployments show phase increments before merge.
- Live: [production URL] · Preview: [latest preview URL]

## Privacy and scripts

- Trackers/scripts: [none / list exactly what runs, from
  `docs/DECISIONS.md`]
- Privacy policy: [link or "not needed — no data collected (dated
  check)"] · contact: [how to reach the owner]

## License and credits

- **Site license:** [MIT or GPL-3.0; replace this placeholder].
- Assets and dependencies with their licences: `docs/DECISIONS.md`
  (licence inventory). Do not leave bracketed placeholders in a public
  launch.
