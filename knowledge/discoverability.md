# Discoverability — SEO, share cards, honest measurement

> Being findable is part of shipping, not an afterthought phase — but the
> **launch-phase** checklist owns the final walk-through; this file is the
> reference. No tricks, no bought links, no cloaking (law 10). Google's
> spam policies are the fence: [spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
> — checked 2026-12-08.

## 1. The on-page fundamentals (every page)

| Element | Rule |
|---|---|
| `<title>` | Unique, front-load the real topic, ≤ ~60 chars; the site name last |
| `<meta name="description">` | Unique, honest summary, ≤ ~155 chars — written for a human deciding whether to click |
| One `<h1>` | Matches the page's actual subject; heading hierarchy descends without skips |
| Canonical | `<link rel="canonical">` self-referencing (prevents duplicate-URL dilution) |
| Language | `<html lang="...">` correct for the content (matters for a11y + SEO) |
| Viewport | Present, mobile-first (starter template ships it) |
| Favicon + `apple-touch-icon` | Present — missing icons read as abandoned |
| Share card | Open Graph (`og:title`, `og:description`, `og:image`, `og:url`) + Twitter card — the image is 1200×630, legible small, honest |

The launch checklist verifies these; write them per page as pages are
built (phase records list them as parts, not as a final-week scramble).

## 2. Sitemap, robots, crawl hygiene

- `templates/robots.txt` ships the default: allow all, point at
  `sitemap.xml` — **unless** the site deliberately hides thin/draft
  sections (record why in `DECISIONS.md`; hiding real content to game
  crawlers is not allowed).
- `templates/sitemap.xml` is the Tier 1 pattern: one `<url>` per real
  page with a real `<lastmod>`. Tier 2+ generators produce it — same
  contract.
- No `noindex` on pages meant to be found; no doorway pages, no
  keyword-stuffed boilerplate (law 5).
- Internal links are the site's own PageRank: descriptive anchor text,
  every important page reachable within a few clicks from home.

## 3. Content that earns search (see also `content-structure.md`)

- Answer the searcher's actual job; one page = one job.
- Original facts, examples, and tables beat recycled generalities —
  and every fact is owner-verified (law 14).
- Freshness: dates shown only when true; update pages when reality
  changes, don't churn timestamps.
- India-first realities if that's the audience: language the audience
  uses, data-light pages (mid-range phones, patchy networks), and search
  phrases recorded with country/date in `docs/RESEARCH.md`.

## 4. Measurement — none is the default

- **Analytics is a DECIDE-ONCE** (plan chat) and its install is a GATE
  (RULES question policy — privacy-relevant). Valid choices:
  **none** (fine for a brochure), privacy-light self-hosted/cookieless
  counters, or a full tool the owner explicitly picks.
- Whatever is chosen: disclosed in the privacy policy, blocked in the EU/
  consent-mode scenarios if it sets identifiers, and never mixed with
  dark-pattern consent (pre-checked boxes are forbidden, law 8).
- Third-party scripts are also a `security-privacy.md` review item:
  SRI where possible, pinned, no surprise tag managers.
- Search Console / Search Central verification is an **owner action**
  (account creation on their terms); record that it was done and when —
  never agent credentials.

## 5. What this playbook does NOT do

- No bought links, private blog networks, link exchanges, or "SEO
  packages" (law 10).
- No AI-generated content farms, doorway clusters, or fake reviews.
- No guarantee of ranking, traffic, or revenue — the kill test in
  `docs/RESEARCH.md` judges reality, and reality is allowed to say no.
