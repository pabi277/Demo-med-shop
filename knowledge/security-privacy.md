# Security and privacy — for sites that ship static files

> A static site has almost no attack surface — until it ships a script, a
> form, or a secret. This is the Tier 1–3 threat model: what can go wrong,
> what to do about it, and the line where a backend changes the regime
> (Tier 4 in `stack-choice.md`). Read-only guidance; tests only on
> systems the owner owns. Checked 2026-12-08.

## 1. The one rule that catches most incidents

**Anything in the shipped bundle is public.** If a value is in HTML, CSS,
JS, or a source map, assume an adversary has read it. Therefore:

- No API keys, tokens, webhook secrets, private URLs, registrar/DNS
  credentials, or personal data in the repo, the bundle, or CI logs.
- "Obfuscated" or minified is not secret. `SOURCEMAP=off` for production
  if maps would expose more than you intend.
- CI secrets (if a Tier 4 step ever needs them) stay in GitHub Actions
  secrets, referenced by name; the launch checklist greps the shipped
  output for anything that looks like a credential.

## 2. Third-party scripts (the real risk surface for static sites)

Every `<script src>` from elsewhere is code with your origin's power over
your readers:

- **Recorded need first** — scripts are never added by taste. Analytics
  is a DECIDE-ONCE + GATE (`discoverability.md`); widgets/CDNs go through
  the reuse scorecard (`reuse-web.md` §3) and the security review.
- **Pin + integrity:** version-pinned URLs with Subresource Integrity
  (`integrity` + `crossorigin`) where the provider offers it; self-host
  when the licence allows — no `latest` CDN URLs.
- **No surprise tag managers**, cryptominers, forced notifications, or
  "smart" widgets that inject their own scripts (law 9).
- Content-Security-Policy: start with a report-only header the host
  allows (GitHub Pages can't set headers itself — use meta CSP or the
  chosen host's header config; record the mechanism). At minimum:
  disallow `eval`, restrict `object-src`, and only allow the origins you
  actually use.

## 3. Forms without a backend (Tier 1-safe patterns)

- **Default: no form.** A `mailto:` link or a plain instruction solves
  most contact needs with zero data handling.
- If a form matters: use a reputable form service (or static-host form
  feature) chosen and recorded via the reuse scan — read its privacy
  terms; the site's privacy policy names it and says exactly what is
  collected and why (law 8).
- Never silently `GET`-submit data into query strings (logs, history,
  referrers). Never collect sensitive categories (health, finance,
  identifiers) without the owner's explicit legal review — that is a
  GATE and usually means the site shouldn't.
- Spam protection that doesn't violate privacy: honeypot fields,
  rate-limits on the provider, math questions — not invisible trackers or
  consent-violating fingerprinting.

## 4. Transport and headers

- HTTPS everywhere (law 6); no mixed content — the quality gate fails it.
- HSTS only if the host sets it reliably (then leave it on); no custom
  headers possible on plain GitHub Pages — record that limitation in
  `DECISIONS.md` and prefer a host that can set headers if the site
  grows scripts (a stack/host revisit, gated).
- Clickjacking/X-Frame: `frame-ancestors` where headers are settable;
  otherwise `X-Frame-Options` meta is unreliable — low priority for
  content sites, revisit at Tier 4.

## 5. Dependencies and supply chain

- Pin every npm/toolchain version (Tier 2+); commit lockfiles.
- Prefer few dependencies with clear licences over many with none; the
  launch checklist reconciles `DECISIONS.md`'s licence inventory against
  what actually ships.
- CI runs untrusted-ish code on purpose (validators, Lighthouse) — pinned
  versions only; no `npx some-tool@latest` in workflows.

## 6. Privacy obligations (honesty over legalese)

- The privacy policy (`templates/launch-checklist.md` item) describes
  **real** behaviour: what the host logs, what scripts run, what forms
  collect, retention, and contact/deletion path. Written in plain
  language, signed by the owner's contact.
- Consent before non-essential cookies/trackers (law 8); India's DPDP
  Act 2023 and the GDPR/ePrivacy rules both reward the same minimal
  behaviour: **collect less**. Verify current guidance before adding any
  tracker — dated in `PURPOSE.md`'s policy sources.
- No third-party "consent theater": if there are no non-essential
  trackers, there is no banner — do not add one for show.

## 7. When the site grows a backend (Tier 4 triggers this file's sequel)

The moment a server, database, or login exists, this file is no longer
enough: auth hardening, input validation, rate limiting, secrets
management, backups, and a real threat model enter scope — plus the
privacy review above, escalated. That transition is a GATE (stack tier
change) and must be recorded as a new phase with its own plan; never
slide into it mid-phase.
