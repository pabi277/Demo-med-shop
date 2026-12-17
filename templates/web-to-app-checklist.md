<!-- SPDX-License-Identifier: MIT -->

# Web → app checklist — the gate before anything is packaged or submitted

Walk it in order: **A (PWA) → B (TWA/Play) → C (Capacitor)** — do only the
section your path needs. Any `NO` blocks packaging (law: stop at the gate —
package ID, purchase, deploy, and submission are owner GATEs). Mark
`CAN'T VERIFY` honestly.

## A. PWA ready (step 0 — required for every path)

- [ ] `manifest.webmanifest` filled: no `[PLACEHOLDER]` left, `name`
      sensible, `start_url` and `scope` match the real site root.
- [ ] Icons exist and match the manifest: 192, 512, **512 maskable**
      (safe-zone checked — nothing important cropped by the circle).
- [ ] `sw.js` registered; **offline test done**: enable airplane mode,
      reload — shell renders, no broken white page.
- [ ] `CACHE_VERSION` bumped since the last deploy that changed shell
      files; old caches purge on activate (check Application → Cache
      storage after one update cycle).
- [ ] Install works on a real phone: browser menu → "Install app" /
      "Add to home screen" → icon launches standalone (no browser UI).
- [ ] No console errors on install/launch; HTTPS everywhere (law 6).
- [ ] Colour tokens in the manifest (`theme_color`, `background_color`)
      match the site's design direction, not random defaults.

## B. TWA / Play package (step 1)

- [ ] Package ID chosen and **explicitly approved by the owner** —
      permanent once published (GATE); matches what Bubblewrap/PWABuilder
      generated.
- [ ] `assetlinks.json` deployed at
      `https://<domain>/.well-known/assetlinks.json` — valid JSON, the
      **real** package name, the **real** SHA-256 of the upload/release
      keystore; verified with Google's Digital Asset Links check (URL
      returns 200, not 404).
- [ ] Full-screen works after verification (no browser address bar) and
      the app opens the right origin — not a random redirect.
- [ ] Signing: keystore + passwords live in CI secrets (names only),
      never in git; fingerprint recorded in `docs/DECISIONS.md`.
- [ ] Play honesty pass: the app is genuinely useful (real content,
      works offline or explains why not), not an ad shell or empty
      wrapper; target API meets the current requirement (law 6 — verify
      live, don't trust a dated number); privacy policy + Data Safety
      match what the **app** actually does.
- [ ] Wrapper tool versions pinned (bubblewrap CLI / PWABuilder output)
      and recorded; rebuild reproducible in CI.
- [ ] Store listing screenshots show the real shipped experience; no
      placeholder text (content is owner-verified, law 14).

## C. Capacitor wrapper (step 2)

- [ ] Evidence recorded for **why native was needed** (what the PWA
      could not honestly do) — in `docs/DECISIONS.md`.
- [ ] One source of truth: wrapper loads the same build the site ships;
      no divergent copy of content inside `android/`.
- [ ] Every installed plugin: licence row in `docs/DECISIONS.md`, one
      per job, permission prompts have a user-visible reason.
- [ ] Android project builds green in CI with the signing pattern;
      APK artifact downloadable from the phase run.
- [ ] UX coherence: hardware back button behaves (history, then exit —
      no silent app kill), no double-scroll weirdness, splash matches
      the design tokens, offline behaviour still honest.
- [ ] Privacy re-read: any new native permission is disclosed in the
      privacy policy and Data Safety **before** submission (law 8).

## D. Final gate (all paths)

- [ ] CI green on the release commit (quality gate: links, validity,
      budgets).
- [ ] All of `templates/launch-checklist.md` still green for the site
      itself — the app cannot be better than the site it wraps.
- [ ] Report: every green item, every blocker, every `CAN'T VERIFY`,
      with dates and evidence — then **stop before submission** and wait
      for the owner's explicit command.
