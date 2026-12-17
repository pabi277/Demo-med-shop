# Hosting and deploy — ₹0 by default, previews every phase

> GitHub Actions is the build machine; a free static host is the stage.
> Everything here assumes **zero spend** — any payment, domain purchase,
> or plan upgrade is a money GATE, asked explicitly, never assumed.
> Host terms change; verify at selection time and record the choice with
> its date in `docs/DECISIONS.md`. Checked 2026-12-08.

## The default path (Tier 1–3, no backend)

| Piece | Default | Why |
|---|---|---|
| Repo | GitHub, one per site (law 5) | Already the CI machine |
| Checks | `.github/workflows/` (from `templates/deploy-pages.yml`) | Green checks gate every push |
| Host | **GitHub Pages** | Free, no account beyond GitHub, HTTPS included, deploys from the same workflow |
| URL | `<owner>.github.io/<repo>/` subpath, or a free subdomain the host offers | ₹0; subpath needs base-path care (below) |
| Domain | Free subdomain now; purchase later as its own money gate | Never surprise-spend |

### Subpath gotcha (GitHub Pages project sites)

Serving at `/repo/` means every absolute path must include the base
(`href="/repo/style.css"`). Avoid absolute paths entirely: use **relative**
links (`style.css`, `../page/`) and the starter template's
`<base>`-free relative style — then the site works at any base and
locally. Record the base decision in the phase record when first deployed.

## Alternative free hosts (record as DECIDE-ONCE if chosen)

| Host | Shape | Notes to verify at selection time |
|---|---|---|
| **Cloudflare Pages** | Git-integrated, free tier | Custom-domain focus; check free-tier limits and regions |
| **Netlify** | Git-integrated, free tier | Generous free tier; check form/credit limits if forms are used |
| **Vercel** | Git-integrated, free tier (Hobby — personal projects) | Branch/PR previews per phase are the owner's fastest look at a phase; production deploys stay GATE actions ([CONNECTIONS.md](../../CONNECTIONS.md)). Hobby is personal/non-commercial; commercial use needs the Pro plan — a money GATE |
| **GitHub Pages** | Git-integrated (this repo's template) | 1 GB soft limit, build-minute limits for Tier 2 — fine for static v1 |

Selection criteria, in order: (1) ₹0 with headroom, (2) HTTPS +
automatic deploys from `main`, (3) preview deployments per branch/PR
(phase chats use these as the preview URL), (4) rollback story, (5)
acceptable-use terms the site actually satisfies (no scraped content, no
abuse). Record the pick + check date.

## Choose by website type (survey checked 2026-12-17)

The default path above still governs Tier 1–3 static sites. When the
site's shape is different, start here. Every pick is a DECIDE-ONCE:
record host + check date in `docs/DECISIONS.md`, and re-verify the
limits at selection time — free tiers move fast.

| Site type | First pick (₹0) | Limits that matter | Notes / runner-up |
|---|---|---|---|
| **Static** (HTML/CSS/JS, portfolio, docs) | **Cloudflare Pages** | Unlimited requests/bandwidth; 500 builds/mo; 20k files, 25 MiB max per file; 100 custom domains/project; no card | GitHub Pages: 1 GB site, 100 GB/mo soft, public repos only on free, **no business/e-commerce/SaaS use**. Netlify: **300 credits/mo** (since 2025-09) — at 0 credits *every* project pauses; the old "100 GB" figures are stale |
| **PHP + MySQL** (login, CMS, classic dynamic) | **InfinityFree** | 5 GB, PHP 8.3, MySQL 8 / MariaDB 11.4, 400 databases, unlimited traffic, free SSL, no card, no injected ads | Catches: daily hit cap (a spike can suspend the site), no SSH, short PHP execution time. ByetHost: 5 GB NVMe, PHP 8.3, unlimited MySQL — SSL free only on *their* subdomain. Never a host still on PHP 7 (EOL 2022) |
| **Firebase-stack** (backend already Firebase) | **Firebase Hosting Spark** | 10 GB storage; **360 MB/day** transfer (pricing page) ≈ 10 GB/month (quotas page) — same allowance, the daily figure is the one that bites; free SSL; CLI deploy; `web.app` subdomain | Over the limit: site disabled until next month, or Blaze pay-as-you-go — Blaze introduces billing exposure (money GATE; set budget alerts, never attach a card casually). **Firebase App Hosting has no free tier at all** (Blaze only). Dynamic code pushes you to Cloud Functions' separate metered quota |
| **Node/Python/Docker backend** (API, server-rendered) | **Render** | 750 instance-hrs/mo ≈ **one** always-awake service (744 hrs in a month — two busy ones exhaust it ~day 15 and *all* free services suspend until the 1st); 512 MB / 0.1 vCPU; **sleeps after 15 min idle** (~1 min wake); 5 GB bandwidth/mo; no card | Free services **lose local files on every spin-down**; **no SMTP** (ports 25/465/587 blocked); free Postgres **expires 30 days after creation** (14-day grace, then deleted — prototype only). Railway ($1–5/mo credit, sleeps 5–10 min) and Fly.io (Free plan since 2026-11-23: $5/mo **with card**) need cards; Koyeb's free tier has conflicting reports (free instance vs Pro-only) — verify before choosing. Prefer pause-don't-bill hosts; Render *bills* past bandwidth if a card is on file, suspends if not |
| **Serverless API** beside a static site | **Cloudflare Workers** | 100k requests/day, 10 ms CPU per request, 128 MB per isolate; no sleep | KV, D1, R2 are separate products with their own free quotas. Vercel Hobby: 1M invocations/mo but **non-commercial use only** |
| **Database** (login/data apps) | **Neon** (Postgres) | 1 GB/project (20 GB total), 100 CU-hrs/mo, scale-to-zero after 5 min (first query after idle is slower — add retries), no card | Supabase: 500 MB + auth + storage + realtime, but **pauses after 7 days idle** (manual unpause, restorable 1 year), 2 active projects, **no backups on free — self-dump mandatory**. Turso: 5 GB edge SQLite, archives after 10 days. MongoDB Atlas M0: 512 MB, pauses after 30 days. Avoid: Render free Postgres (30-day expiry), PlanetScale/Xata (no free tier at all) |
| **Managed CMS / no-code** | WordPress.com Free · Google Sites | Ads + provider subdomain on free | Out of the agent-built path; listed only so the owner recognizes when a "hosting" ask is really a CMS ask |

**Three universal catches:**

- **Card required** means the free tier is not really ₹0 to start:
  Koyeb/Fly.io verify or hold with cards; a hold is not a charge, but it
  is a payment instrument on file — owner decision.
- **Commercial-use bans:** Vercel Hobby and GitHub Pages free both
  prohibit business/e-commerce/SaaS use. A site that will make money
  must pick a host whose free terms allow it (Cloudflare, Netlify) or
  pay — the upgrade is a money GATE.
- **Pause vs bill:** prefer hosts that *pause* over hosts that *invoice*.
  Know the overage policy before the spike (Limits and honesty below).

**Conflicting reports found in the survey (verify at selection time):**
Railway's monthly credit ($1 vs $5 across sources) · Koyeb free tier
(free instance vs Pro-only since 2026-02) · Firebase transfer unit
(360 MB/day vs 10 GB/month — both official pages).

Sources (checked 2026-12-17): [State of Free Hosting
2026](https://snapdeploy.dev/state-of-free-hosting) ·
[free-hosting list (30
providers)](https://klymentiev.com/blog/free-hosting-list) ·
[iTechGuides 2026
comparison](https://www.itechguides.com/12-best-free-website-hosting-services-compared-in-2026/) ·
[free database
hosting](https://fastero.com/blog/free-database-hosting) ·
[Render free-tier
limits](https://socketjournal.com/render-free-tier-deploy/) ·
[free backend hosting
2026](https://snapdeploy.dev/blog/free-backend-hosting-2026-apis-servers).

## Deploys and previews

- **Phase chats never deploy `main`.** The phase pushes its session
  branch; CI runs the checks; the host's **branch/PR preview URL** (or
  the workflow's uploaded artifact) is the phase's preview. The owner
  opens it and looks — progress, not launch.
- **Merge to `main` is the release act** — gated by the merge gate in
  `site-rule.md`. The deploy job in `templates/deploy-pages.yml` runs
  only on `main` after checks pass.
- **Rollback:** re-run the previous green deploy, or revert the merge
  commit and push `main` (owner-authorized). Keep the last known-good
  deploy id in `docs/phases/` records — facts read from CI, never
  guessed.
- **Never** hand-upload over a live site from a phone as the release
  path; the pipeline is the pipeline.

## Domains, DNS, HTTPS

- Purchase and DNS changes are **always gates** (RULES question policy).
  When they happen: registrar account = owner-controlled, 2FA on, no
  DNS API tokens in git or chat (record *that a token exists* in
  `DECISIONS.md`, never the token).
- HTTPS: use the host's auto-provisioned certificate (all defaults above
  do). No mixed content — law 6; `quality-gates.md` fails the build on it.
- Pointing a custom domain is a launch-checklist item
  (`templates/launch-checklist.md`), not a phase-by-phase chore.

## Limits and honesty

- Free tiers are real products with real caps (bandwidth, builds,
  minutes). Read the current limits before choosing; re-read yearly
  (`webplaybook/MAINTENANCE.md`).
- A spike of traffic is a good problem; know the overage policy before
  it happens — overage billing without a gate is a spend the playbook
  forbids. Prefer hosts that degrade gracefully over ones that invoice.
- Backup: the repo *is* the backup (plus its history). No site content
  may exist only on a host's dashboard.
