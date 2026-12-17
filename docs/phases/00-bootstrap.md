<!-- SPDX-License-Identifier: MIT -->

# Phase 0 — Bootstrap, Snapshot, D1 Schema & Hello Deploy

- **Status:** 🚧 in progress (local + CI + Arena live preview green; awaiting owner Cloudflare Workers Builds + D1 connection for the permanent `*.workers.dev` preview URL) · **Date:** 2026-12-17 · **Branch:** `arena/40a68095-demo-med-shop`
- **CI:** run `50128797216` green (30s, `https://github.com/pabi277/Demo-med-shop/actions/runs/50128797216`) · **Code tip SHA:** `3e099ec2c376077496624ae178535dd48fa9c4af` · **Provenance:** AppFlow @ `6cabdd132690c65ef120f25508c709ea198172a3` (reference only)
- **Preview:**
  - **Arena live preview (session sandbox):** running `Website` on `0.0.0.0:4173` (`npm run preview`) — *shows: amber Demo Mode banner, Bhunia Medical (Demo) Navy/White/Medical Green header with `EN | বাংলা` toggle, Phase 0 hero, live D1 health card (`Connected`, `16 / 16` tables, `Seeded (synthetic)`, `6` specializations, `6` sample doctors, `8` services, `8` sample bookings), `/api/health` JSON link, and honest Phases 0-D–12 roadmap list (zero dead links or placeholder buttons).*
  - **Permanent Cloudflare `*.workers.dev` preview URL:** **`https://arena-40a68095-demo-med-shop-demo-med-shop.pabit2649.workers.dev/`** (Worker `demo-med-shop`, Preview `arena-40a68095-demo-med-shop`, Build `#4351ca6f`, 49s, green on commit `8ca7774`). Verified live on 2026-12-17: `/en/` and `/bn/` render cleanly, `/robots.txt` serves from Workers Static Assets, and `/api/health` returns `{"ok":true,"environment":"preview","demoMode":true,"db":{"connected":true,"tablesCount":0}}`.
  - **Why Phase 0 is still `🚧`:** remote D1 `bhunia-medical-db` (`8fdbfaa6-767c-4ce3-9e19-b351b4696d34`) currently reports `0 / 16` tables because `drizzle/0000_initial_schema.sql` includes Drizzle's `--> statement-breakpoint` markers (which comment out subsequent SQL when the Cloudflare D1 web console flattens newlines on paste). Added comment-free, idempotent `scripts/d1-console/01-schema.sql` and `scripts/d1-console/02-seed.sql` (generated and verified flattened ×2 by `scripts/export-console-sql.mjs`). Once the owner runs them and `/api/health` reports `16 / 16` (and seeded counts), Phase 0 flips to ✅.

## Parts

- **0.1** — Copy frozen AppFlow snapshot (`knowledge/`, `templates/`), add `README.md` provenance line (`6eb8f293e0e5f1128be280e9cf25348886ab2036`); promote `plan/` → `docs/` + root with 2026-12-17 bootstrap date & confirmed git author, add MIT `LICENSE` + `.gitignore`, remove `plan/` (`8aed04f`) — ✅ done
- **0.2** — Scaffold Hono 5 + Vite 8 + `@cloudflare/vite-plugin@1.72.2` + Tailwind CSS v4 CLI + Drizzle ORM + `wrangler.jsonc` + strict `tsconfig.json` + `.dev.vars.example` + `.htmlvalidate.json` — ✅ done
- **0.3** — Author full 16-table Drizzle schema (`src/db/schema.ts`), generate initial SQL migration (`drizzle/0000_initial_schema.sql`), build idempotent `DEMO_MODE` seed & reset helpers (`src/db/seed.ts`, `scripts/seed-local.mjs`) chunked for D1's 100-parameter limit — ✅ done
- **0.4** — Build bilingual EN/BN hello page + `/api/health` (`src/index.tsx`), Vitest Workers+D1 integration tests (`test/phase0.test.ts`), HTML/link/budget/secret gate (`scripts/check-quality.mjs`), pinned GitHub Actions CI (`.github/workflows/ci.yml`), and verify local/Arena preview — ✅ done *(code & CI)* · 🚧 awaiting owner's Cloudflare Workers Builds + D1 connection for the permanent `*.workers.dev` preview URL

## Reused (reuse-first scan for this phase)

- **SSR & HTTP router** — `DEPEND` — `hono@5.0.3` (MIT, 0 deps, `node>=22.12.0`).
- **ORM & SQLite migrations** — `DEPEND` — `drizzle-orm@0.45.4` (Apache-2.0) + `drizzle-kit@0.31.11` (MIT).
- **Schema validation** — `DEPEND` — `zod@4.6.7` (MIT) + `@hono/zod-validator@0.9.1` (MIT).
- **CSS utility & token build** — `DEPEND` — `tailwindcss@4.3.5` + `@tailwindcss/cli@4.3.5` (MIT). Chosen over `@tailwindcss/vite@4.3.5` so `public/assets/app.css` is emitted deterministically for Workers Static Assets without a client JS bundle.
- **Build & Workers CLI** — `DEPEND` — `vite@8.4.4` (MIT) + `@cloudflare/vite-plugin@1.72.2` (MIT, `latest-1`, 2026-12-11) + `wrangler@4.175.0` (MIT OR Apache-2.0) + `@cloudflare/workers-types@5.20261216.1` (MIT OR Apache-2.0). `@cloudflare/vite-plugin@2.1.1` (2026-12-16) was rejected because it removed `wrangler.jsonc` loading in favor of `cloudflare.config.ts`.
- **Typecheck** — `DEPEND` — `typescript@7.0.2` (Apache-2.0); verified clean with `tsc --noEmit`.
- **Workers + D1 test runner** — `DEPEND` — `vitest@5.1.2` (MIT) + `@cloudflare/vitest-plugin@1.12.1` (MIT, 2026-12-16). Replaced planned `@cloudflare/vitest-pool-workers@0.23.0` + `vitest@4.1.12` after npm 10.9.8 Arborist crashed (`Cannot read properties of null (reading 'edgesOut')`) in `#loadPeerSet`.
- **HTML quality gate** — `DEPEND` — `html-validate@11.29.0` (MIT).
- **Brand mark, seed/reset, quality gate script** — `BUILD` — small repo-specific inline SVG (`BrandMark`), `src/db/seed.ts`, `scripts/seed-local.mjs`, and `scripts/check-quality.mjs` (zero external network fetches, zero unpinned `npx` tools).

## Evidence (before / during the change)

- Initial repo check: `pabi277/Demo-med-shop` (public, default `main` @ `a52f72f7bd2645c52b7b70c4ebd7ab5e2d0b2779`), Node `v22.22.3`, npm `10.9.8`, 0 PRs, 0 CI runs, `git var` author `pabi277 <204871773+pabi277@users.noreply.github.com>`.
- `npm install` failure log (`/home/user/.npm/_logs/2026-12-17T18_30_18_736Z-debug-0.log`): `TypeError: Cannot read properties of null (reading 'edgesOut')` in Arborist `#loadPeerSet` under `idealTree:node_modules/vitest` → resolved by switching to `@cloudflare/vitest-plugin@1.12.1` + `vitest@5.1.2` (`added 176 packages in 20s`, 0 errors).
- `vite build` error with `@cloudflare/vite-plugin@2.1.1`: `Found wrangler.jsonc but no cloudflare.config.ts` → resolved by pinning `@cloudflare/vite-plugin@1.72.2` (`latest-1`), keeping `wrangler.jsonc` as single source of truth.
- `vite preview` runtime stderr: `This Worker requires compatibility date "2026-12-17", but the newest date supported by this server binary is "2026-12-15"` → set `compatibility_date` to `"2026-12-15"` in `wrangler.jsonc`.
- Drizzle ORM `0.45.4` wraps D1 `UNIQUE constraint failed` inside `error.cause` (`DrizzleQueryError`) → added `getErrorChainMessage` and `isUniqueConstraintError` in `src/db/index.ts` (reusable in Phase 5 booking `409` handling).
- Cloudflare D1's 100-bound-parameter limit per SQL statement → chunked `users` (6), `doctors` (4), `doctor_weekly_schedules` (8), and `appointments` (4) inserts via `db.batch()` in `src/db/seed.ts`.

## What shipped

- **Frozen AppFlow snapshot (commit `6eb8f293e0e5f1128be280e9cf25348886ab2036`):** `knowledge/` & `templates/` (25 files; never edit) + `README.md` provenance line.
- **Plan docs & repo root (commit `8aed04f`):** `docs/{RESEARCH,ROADMAP,DECISIONS,WEBSITE}.md`, `docs/phases/`, `site-rule.md`, `site-prompt.md`, `README.md`, `LICENSE` (MIT), `.gitignore`; deleted `plan/`.
- **App scaffold & configs (commit `3e099ec2c376077496624ae178535dd48fa9c4af`):** `package.json`, `package-lock.json`, `tsconfig.json`, `wrangler.jsonc` (placeholder D1 `database_id` documented with inline comment), `drizzle.config.ts`, `vite.config.ts` (`host: '0.0.0.0'`, `allowedHosts: true`), `vitest.config.ts`, `.dev.vars.example`, `.htmlvalidate.json`, `public/robots.txt`, updated `docs/{DECISIONS,RESEARCH,ROADMAP}.md` & `README.md`.
- **Database schema & migration:** `src/db/schema.ts` (16 tables, all FKs & indexes, partial unique index `idx_appointments_active_slot` excluding `cancelled`/`rejected`, unique daily token index `idx_appointments_doctor_date_token`), `drizzle/0000_initial_schema.sql` (52 SQL commands), `drizzle/meta/{0000_snapshot,_journal}.json`, `src/db/index.ts`.
- **Synthetic demo seed/reset:** `src/db/seed.ts` (`seedDemoData`, `resetDemoData`, `getDemoCounts`, `getIstDateOffset`) + `scripts/seed-local.mjs` (supports `--reset`). All synthetic records use `@demo.invalid`, `+9100000000xx`, `passwordHash: '!locked-phase3'`, doctor names without `Dr.` prefix, and IST-relative dynamic dates.
- **Worker app & styling:** `src/index.tsx` (`/` → `302 /en/`, `/en` & `/bn` → `301` trailing slash, `/en/` & `/bn/` SSR hello pages, `/api/health`, HTML/JSON 404, baseline security headers omitting `X-Frame-Options` in preview), `src/styles/app.css` (Tailwind v4 + WCAG-verified Navy/White/Green `@theme` seed tokens), `src/types.ts`.
- **CI & quality gate:** `.github/workflows/ci.yml` (pinned `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` v7.0.1 & `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` v7.2.0; verification-only, never deploys), `scripts/check-quality.mjs`, `test/{env.d.ts,apply-migrations.ts,phase0.test.ts}`.

## Tests & gates

- `npm run db:check` — `Everything's fine`.
- `npm run db:migrate:local` — 52 commands executed cleanly on `0000_initial_schema.sql`.
- `npm run db:seed:local` (×2) & `--reset` — seeded 10 users, 6 specializations, 6 doctors, 39 weekly schedules, 2 overrides, 8 services, 3 family members, 8 appointments, 3 payments, 4 notifications; second run returned `already_seeded` idempotently; `--reset` cleanly wiped and re-seeded.
- `npm run typecheck` — `tsc --noEmit` (TypeScript 7.0.2), 0 errors.
- `npm run build` — Tailwind CSS v4 `17.5 KB` minified (`public/assets/app.css` → `dist/client/assets/app.css`), Worker bundle `138.39 kB` (`34.95 kB` gzip).
- `npm test` — `test/phase0.test.ts` **8/8 passed** (16 tables, idempotent seed + synthetic/no-`Dr.` invariants, partial unique active-slot index blocking duplicate active booking + release on cancel & reject + duplicate daily token rejection, `resetDemoData`, redirects, `/en/` & `/bn/` HTML/headers, `/api/health`, HTML/JSON 404).
- `npm run check:html` — secret scan clean (16 files), `/en/` `25.2 KB` & `/bn/` `27.4 KB` (budget `150 KB`), 4 unique internal links OK, zero `http://` mixed content, `html-validate` 0 errors/warnings.
- Live preview smoke check (`Host: 4173-sample.e2b.app`): `/` `302`, `/en/` `200`, `/bn/` `200`, `/api/health` `200` (`tablesCount: 16`, seeded counts, zero PII), `/assets/app.css` `200`, `/robots.txt` `200`, `/en/missing` `404`.
- GitHub Actions CI run `50128797216` — **success** (30s) on `3e099ec2c376077496624ae178535dd48fa9c4af`.
- Visual Pass: not required on Phase 0 (first UI Visual Pass runs in Phase 0-D).
