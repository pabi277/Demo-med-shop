# Content structure — pages, sitemap, and honest words

> Sites fail on structure and words far more often than on code. This is
> the plan-chat-to-content-phase reference: decide the shape first, write
> for the audience's job, keep every claim owner-verified (law 14).
> Accessibility lives here as a writing rule, and is enforced by
> `quality-gates.md`. Checked 2026-12-08.

## 1. Information architecture — the sitemap before the pages

1. **One sentence:** what this site does, for whom. (If it needs a
   paragraph, the scope is wrong — cut.)
2. **Jobs → pages:** each audience job gets exactly one page that
   finishes it. Split when a page tries to serve two jobs; merge when a
   page is a stump.
3. **Draw the tree** in `docs/RESEARCH.md` (or the phase record): home
   → sections → leaves; every leaf reachable in ≤ 3 clicks from home.
   This tree becomes `templates/sitemap.xml`.
4. **Types, not one-offs.** Name the page types up front — e.g. *home*,
   *index/list*, *article/guide*, *about/contact*, *legal* — then build
   each type once as a component/pattern (reuse!) and instantiate it.
5. **Out of scope is a feature.** A visible "not in v1" list in
   `docs/ROADMAP.md` protects the recorded time budget.

## 2. Writing rules (the agent drafts, the owner verifies)

- **Front-load the truth.** The first screen says what this is and why
  to stay; no riddles, no jargon walls.
- **One idea per paragraph; short paragraphs; real headings.** Headings
  are navigation for skimmers and screen readers alike — they must
  describe the content beneath, not tease it.
- **Honesty rules:** no invented statistics, testimonials, prices,
  affiliations, or guarantees (PURPOSE anti-goals). Every number, date,
  name, and claim gets an owner check before launch — the checklist has
  the line item.
- **Write for the recorded search phrases** (`docs/RESEARCH.md`), in the
  language the audience actually uses — naturally, never stuffed
  (`discoverability.md`).
- **Calls to action are invitations, not traps:** one clear primary
  action per page; no fake scarcity, no pre-checked anything, no
  manipulative wording (law 9).
- **Dates:** show last-updated only when true; keep a habit of revisiting
  stale pages (annual maintenance).

## 3. Accessibility as a writing discipline

- Meaningful link text: "read the launch checklist", not "click here" —
  screen-reader users navigate by link lists.
- Every image that carries meaning gets `alt` text describing its job;
  decorative images get empty `alt=""`.
- Tables have header rows; forms have visible `<label>`s and instructions
  that name errors in plain words.
- Color never carries meaning alone (red/green status also has a word or
  icon).
- Target sizes and contrast are design-token decisions frozen before
  build — cheap then, expensive later.

## 4. Content production workflow (fits the phase model)

| Phase chat does | Owner does |
|---|---|
| Draft pages/types from the IA tree + research notes | Supply real facts, names, prices, offers |
| Wire internal links and anchors as pages land | Flag anything factually wrong in chat |
| Keep tone consistent with the frozen voice note | Final read-through at the launch gate |

- Drafts land in the repo with the code that shows them — content is not
  a separate late phase unless the owner chooses a content-heavy
  roadmap (then it is its own phase with its own "Done means").
- Never publish placeholder text as if real ("Lorem", fake reviews,
  example claims) — a launch blocker in `launch-checklist.md`.

## 5. Multi-language (only if decided)

- Languages are DECIDE-ONCE in the plan chat. If chosen: one locale per
  page URL pattern (`/en/…`, `/hi/…`), `hreflang` pairs correct,
  `lang` per page, and translations are owner-verified (machine drafts
  still get a human pass — law 14).
- Partial translation beats fake completeness: ship fewer pages fully
  honest rather than every page machine-raw.
