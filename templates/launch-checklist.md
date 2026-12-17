<!-- SPDX-License-Identifier: MIT -->

# Launch checklist — the gate before the production domain points here

Walk this against the **shipped commit** with green CI. Any `NO` or
unchecked item blocks launch (law: stop at the gate — no production
deploy or DNS change without the owner's explicit command). Mark
`CAN'T VERIFY` honestly; never invent a PASS.

## Build and checks

- [ ] CI green on the launch commit: internal links · HTML validity ·
      secret-pattern scan (`knowledge/quality-gates.md`).
- [ ] Budgets recorded and green (Lighthouse ≥ 90 key pages, page weight
      ≤ ~150 KB) — or the omission recorded in `docs/DECISIONS.md`.
- [ ] axe: 0 serious/critical on key pages (if wired); keyboard-only
      pass done (launch-gate hands-on look, dated in the phase record).
- [ ] Mobile look at 360 px on a real phone: no horizontal scroll, taps
      reachable, text readable without zoom.
- [ ] HTTPS works, no mixed content, no console errors on key pages.

## Content and honesty (owner)

- [ ] Every fact, price, claim, date, name, and testimonial verified by
      me (law 14) — no placeholder text anywhere public.
- [ ] Titles/descriptions/`lang` correct per page; one `<h1>` each;
      favicon and share card render right when the URL is pasted.
- [ ] Ownership + contact visible on the site; site license stated.
- [ ] Voice and design match the approved direction in
      `docs/RESEARCH.md` (clean-room held — nothing copied).

## Discoverability

- [ ] `robots.txt` live and intentional; `sitemap.xml` lists exactly the
      real pages; canonical links self-referencing.
- [ ] Internal links: every important page ≤ 3 clicks from home.
- [ ] Search Console (owner account): site added, sitemap submitted —
      recorded with date in `docs/DECISIONS.md`.
- [ ] Analytics: [none / installed per the recorded decide-once + gate];
      consent behavior matches the privacy promise (no pre-checked
      anything).

## Privacy, security, scripts

- [ ] Privacy policy truthful to the shipped build (or a dated "no data
      collected" note) — names every script/form/provider that exists.
- [ ] Licence inventory in `docs/DECISIONS.md` matches what actually
      ships (dependencies, fonts, icons, images).
- [ ] No secrets in the bundle (grep gate green + human skim of
      network/devtools for key pages).
- [ ] Third-party scripts: pinned, integrity-checked where possible,
      only the recorded set.

## Domain, DNS, hosting (gates — owner actions)

- [ ] Free subdomain verified live **or** domain purchase executed as an
      explicit money gate (registrar, 2FA, owner-controlled email).
- [ ] DNS records correct; propagation complete; HTTPS certificate
      active for the custom domain.
- [ ] Rollback path known: last green deploy id recorded; revert-and-push
      plan stated in the phase record.
- [ ] Host limits read (bandwidth/builds/overage policy) — dated note in
      `docs/DECISIONS.md`; no surprise-invoice configuration.

## Go / no-go

- [ ] Report delivered: every green item, every blocker, every
      `CAN'T VERIFY`, with dates and evidence.
- [ ] Owner's explicit launch command received in chat — then deploy.
