# Web → app — turn the live site into an installable app

> The cheapest app of your website is the one you don't build: a **PWA**
> installs from the site itself. Only wrap or package when a real reason
> exists (store presence, home-screen share target, native capability).
> This file is the ladder, the verified toolbox, and the per-path steps.
> Every repo below checked against the GitHub API on **2026-12-08**.
> Law check: package IDs and store submissions stay GATEs
> (`site-rule.md` §3); law 6's modern baseline applies to wrappers too.

## 1. The ladder — take the lowest step that solves the problem

| Step | What you get | Cost | Choose when |
|---|---|---|---|
| **0 · PWA (default)** | Installable from the browser: home-screen icon, standalone window, offline via service worker — no store, no wrapper | One manifest + one worker (templates below) | Always start here; most "I want an app" needs are this |
| **1 · TWA / Play package** | Your PWA published to Google Play as a real listing, running in Chrome via Trusted Web Activity | `assetlinks.json` + Bubblewrap (or PWABuilder) + the usual Play gates | Store presence **without** maintaining a second codebase — the site stays the app |
| **2 · Capacitor wrapper** | A native shell app embedding your site, with a plugin bridge for camera/files/notifications/push | A small Android project + CI build + plugin licences | You need native APIs a PWA cannot honestly get |
| **3 · Tauri v2** | Same web frontend → desktop **and** mobile binaries, Rust core | Build toolchain; different store paths | Desktop is the actual goal, mobile secondary |
| **4 · Native rewrite** | A real Android app (Compose) — leaves this playbook | The AppFlow app playbook + its `templates/native-android` starter, on the owner's recorded time budget | The web experience itself is the wrong product — see AppFlow `PLAN.md` |

Steps 1–2 keep **one source of truth**: the website. Never fork the
content into a wrapper copy — update once, ship everywhere.

## 2. Repo layout — web in a folder, app in parallel

The default topology for any conversion (decide-once, override only with
evidence). **One repo, two folders, one source of truth:**

```
repo/
├── web/                  ← THE site: lives here, deployed, reachable
│   └── index.html …      ← by URL from phase 1 onward and forever
├── app/                  ← the app layer, built IN PARALLEL:
│   ├── (TWA)  bubblewrap project pointing at the web/ URL
│   └── (Capacitor) shell with webDir → ../web build output
├── docs/                 ← plan file set (RESEARCH/ROADMAP/DECISIONS)
└── site-rule.md · site-prompt.md · README.md
```

Rules that make the layout work:

- **The URL is live early and stays live.** Web phases (content, UI,
  quality) always end with a preview/production URL; nothing in the app
  track may take it down or fork it.
- **The app consumes `web/` — never a copy.** Packaging points at the
  same folder/build (TWA wraps the deployed URL; Capacitor's `webDir`
  reads `../web`). A second copy of content is a fork — rejected.
- **Parallel phases, one rhythm.** Web phases and app phases interleave
  in any order the roadmap sets; each phase ends with its artifact
  (preview URL for web, checklist-green + APK/installable for app).
  A typical start: `web/` skeleton → URL live → PWA hardening (also the
  app's step 0) → packaging in `app/` while web phases continue.
- **Hosting serves `web/` directly** — GitHub Pages: Settings → Pages →
  source branch → `/web` (or a deploy workflow publishing that folder);
  any static host: publish directory = `web/`.
- The mode choice (PWA/TWA/Capacitor) decides what `app/` contains; PWA
  mode needs no `app/` folder at all — the install layer lives in
  `web/` itself.

## 3. The verified toolbox

| Tool | Licence | Last push | Role |
|---|---|---|---|
| [vite-pwa/vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa) | MIT | 2026-12-01 | Generates manifest + service worker for Vite sites (Tier 2+) |
| [serwist/serwist](https://github.com/serwist/serwist) | MIT | 2026-11-24 | Modern service-worker toolkit (the post-Workbox path) |
| [pwa-builder/PWABuilder](https://github.com/pwa-builder/PWABuilder) | `LICENSE.txt` present (GitHub reports NOASSERTION — read before redistributing) | 2026-12-08 | Hosted, **phone-friendly**: paste your URL → Android/iOS/Windows packages; also source of the packaging pipeline |
| [GoogleChromeLabs/bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) | Apache-2.0 | 2026-12-03 | CLI that wraps your PWA as an Android TWA project → signed AAB/APK; runs fine in GitHub Actions |
| [GoogleChrome/android-browser-helper](https://github.com/GoogleChrome/android-browser-helper) | Apache-2.0 | 2026-12-07 | The Android library behind TWAs (custom tabs + verification) |
| [ionic-team/capacitor](https://github.com/ionic-team/capacitor) | MIT | 2026-12-08 | WebView wrapper + native plugin bridge (step 2) |
| [tauri-apps/tauri](https://github.com/tauri-apps/tauri) | Apache-2.0 | 2026-12-08 | Desktop + mobile shells from one web frontend (step 3) |
| [apache/cordova-android](https://github.com/apache/cordova-android) | Apache-2.0 | 2026-12-04 | Legacy wrapper — still maintained, but Capacitor is the default choice |
| [chromeos/pwa-play-billing](https://github.com/chromeos/pwa-play-billing) | Apache-2.0 | 2026-06-21 | Official sample: PWA on Google Play **with Play Billing** (monetized PWAs) |
| [shiaho777/web-to-app](https://github.com/shiaho777/web-to-app) | Unlicense | 2026-12-08 | **Phone-first APK workshop**: builds Android APKs from web projects on-device, signs for Play — no PC. Fits this playbook's producer exactly. Notes: Unlicense (public-domain), 3.0 Flutter rewrite in progress — pin a release, read the build before trusting it (it execs build tooling) |

Rejected/not recommended: `successtar/web-to-app` (no licence), hosted
one-click converters that lock your package behind their account (your
package ID and signing keys are yours — `site-rule.md` §5), and any
wrapper that copies the site into an abandoned template.

## 4. Path 1 — PWA (step 0, do this first)

1. Copy [templates/pwa-manifest.json](../templates/pwa-manifest.json) →
   `manifest.webmanifest` at the site root; fill every `[PLACEHOLDER]`
   (name, colors, icon paths). Then add to the `<head>` of every page:
   `<link rel="manifest" href="manifest.webmanifest">` and
   `<meta name="theme-color" content="[your seed colour]">`.
2. Copy [templates/service-worker.js](../templates/service-worker.js) →
   `sw.js`; register it from your pages (one script tag at the bottom of
   `index.html` — see the file's header comment).
3. Add real icons: 192×192, 512×512, and a 512 maskable icon (generate
   from your logo; the launch checklist verifies them).
4. Verify with the walk-through in [templates/web-to-app-checklist.md](../templates/web-to-app-checklist.md)
   §A: install prompt appears, offline reload works, no console errors.
5. Tier 2+ sites: skip the manual worker — configure `vite-plugin-pwa`
   or Serwist instead (same contract: manifest + worker + icons).

No store, no package ID, no signing: the PWA **is** the ease path.

## 5. Path 2 — Play Store via TWA (step 1)

1. Complete Path 1 first — a TWA is your PWA, verified.
2. Pick the package ID (GATE — permanent once published) and signing
   setup: reuse AppFlow's Android CI signing secrets pattern
   (playbook `templates/ci-build.yml` — secrets by name, never values).
3. Deploy [templates/assetlinks.json](../templates/assetlinks.json)
   (filled with your package + SHA-256 cert fingerprint) at
   `https://<domain>/.well-known/assetlinks.json` — this is what proves
   the app may open your origin full-screen.
4. Generate the wrapper project:
   - **On a phone / hosted:** PWABuilder — URL in, package out, follow
     its Android steps.
   - **In CI / terminal:** `@bubblewrap/cli init --manifest
     https://<domain>/manifest.webmanifest` then `bubblewrap build` →
     AAB. Pin the CLI version; record it in `docs/DECISIONS.md`.
5. Run the checklist §B (Play policy): a TWA must be your **real,
   valuable** site — no empty wrappers, no ad-only shells; target API
   (law 6), privacy policy, and Data Safety all still apply exactly as
   for any app.

## 6. Path 2 — Capacitor wrapper (step 2, native APIs needed)

1. Decide which native capability a PWA genuinely cannot do (push
   notifications with your requirements? file system? widgets?) — record
   the evidence; "it feels more native" is not evidence.
2. Add Capacitor to the site repo (Tier 2 build) or a sibling `app/`
   module: `npm i @capacitor/core @capacitor/android` + `npx cap add
   android`. Keep the web build as the source; Capacitor syncs it.
3. Only install plugins whose licences join the inventory in
   `docs/DECISIONS.md`; one plugin per job (reuse scan applies).
4. Build the Android project **in CI** with the signing pattern above;
   every site phase that changes shipped content rebuilds the wrapper —
   same one-phase-per-chat rhythm, preview = APK artifact.
5. Checklist §C applies: wrapper must not degrade the site (offline
   still works, back button behaves, no duplicate content), plus every
   Play item a normal app has.

## 7. Policy and honesty notes (all paths)

- **One truth, one update path:** the wrapper serves the same origin
  content you already ship; don't run a divergent copy.
- **Store value rules:** Play reviews thin wrappers and ad-shells
  poorly — the checklist §B is the honest self-test, not a formality.
- **Permissions are evidence-gated:** a web view that requests contacts
  or SMS with no user-visible reason fails both law 6 spirit and Play
  review.
- **Privacy text follows reality:** if the app adds native permissions
  the website never had, the privacy policy and Data Safety answers
  change with it (law 8) — update before submission, not after.
- **Kill test still applies:** a wrapper does not fix a site nobody
  wants (`docs/RESEARCH.md`'s pre-written test decides, not the packaging
  excitement).

## 8. Sources

Toolbox rows read from the GitHub API on **2026-12-08** (licence, last
push, activity); PWABuilder's hosted workflow and Google's TWA/Digital
Asset Links documentation re-checked the same day. Re-verify quarterly
per the playbook's maintenance cadence (`webplaybook/MAINTENANCE.md` in
AppFlow); replace rows with check dates, don't patch around dead ones.
