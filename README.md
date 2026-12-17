<!-- SPDX-License-Identifier: MIT -->

# Bhunia Medical (Demo)

Bootstrapped from AppFlow @ 6cabdd132690c65ef120f25508c709ea198172a3 on 2026-12-17 (webplaybook)

> **Demo notice:** This repository holds a **clearly labeled demonstration build** of the Bhunia Medical Smart Healthcare & Doctor Appointment Booking Management System, created to preview the full 9-module workflow for the clinic/shop owner. All doctors, schedules, bookings, and records are synthetic sample data — **do not enter real patient information**.

Bilingual (**English + Bengali**) clinic website and 4-role appointment/queue management demo for patients, clinic admins, doctors, and receptionists.

## What it does (v1 — 9 core modules)

- **Public Website (`/en/`, `/bn/`):** Homepage, About Us, searchable/filterable Our Doctors directory, Doctor Profiles, Medical Services, Pharmacy (*Coming Soon*), FAQ, Contact Us (click-to-load Maps facade + inquiry form), safe-demo WhatsApp button, Privacy Policy.
- **AI Face (`/en/answers.html`, `/bn/answers.html`, `/llms.txt`):** Fast, structured Q&A with `FAQPage` & `MedicalClinic` JSON-LD synchronized with the human face.
- **Online Appointment Booking:** Weekly & monthly availability calendar, tappable visual slot grid, atomic race-safe slot locking (zero double booking), unique Booking ID & daily Token Number, bilingual print-to-PDF slip, and cancel/reschedule.
- **Smart Queue & Display Screen:** Unified online + walk-in token queue, privacy-masked public status (token + initials only), and high-contrast waiting-room TV screen (`/queue-display`).
- **Four Role-Based Dashboards:**
  - **Admin (`/admin`):** KPI overview, doctor CRUD, multi-shift schedule management (breaks/holidays/blocked dates/extra slots), appointments, patients, receptionist accounts, availability approvals, bilingual content & services, cash receipts, reports (CSV Excel export + print-to-PDF), simulated notifications, audit log, and demo-data reset.
  - **Receptionist (`/reception`):** Walk-in registration, book on behalf of patients, today's schedules, arrival check-in, token/queue controls, slip printing, cash payment recording.
  - **Doctor (`/doctor`):** Today's/upcoming list, daily schedule, patient history, check-in/complete/next-patient controls, consultation notes & follow-up date, availability change requests.
  - **Patient (`/patient`):** Profile & family members, upcoming/previous appointments, live status & patients ahead, cancel/reschedule, printable slips & receipts, simulated notification history.

*(Post-v1 / held pending shopkeeper approval: live Razorpay checkout, digital prescriptions & report uploads, WhatsApp Business API / TRAI DLT SMS, pharmacy store/inventory, lab booking, video consult, AI assistant, and live-clinic DPDP/auth hardening.)*

## Stack and structure

- **Tier:** Tier 4 (full-stack backend + SQL DB + auth; Law 13 exception recorded in `docs/DECISIONS.md`)
- **Runtime & host:** Cloudflare Workers (Static Assets) + Cloudflare D1 (SQLite) — ₹0 free tier, no card, commercial-friendly
- **Framework & tools:** Hono 5 (JSX SSR + API), Drizzle ORM, Zod, Tailwind CSS v4, `@tabler/icons` (inline subset), self-hosted `Plus Jakarta Sans` + `Noto Sans Bengali`, vanilla TS Fetch, Vite 8, Wrangler 4
- **Plan docs:** `docs/` (`RESEARCH.md` · `ROADMAP.md` · `DECISIONS.md` · `WEBSITE.md` · `phases/`)
- **Rules & state:** `site-rule.md` · `site-prompt.md`

## Checks and deploys

- Every push runs CI: Drizzle migration check, TypeScript check, CSS + Worker build, Vitest (`5.1.x`) + `@cloudflare/vitest-plugin` (D1 integration, concurrency, RBAC, CSRF), internal link check, `html-validate`, and secret-pattern grep (`@axe-core/cli` and `@lhci/cli` join in Phases 0-D / 12).
- Feature branches publish automatic Cloudflare Workers **preview URLs** per phase; `main` deploys only after explicit owner merge approval.
- **Live:** `[PENDING — set at Phase 12]` · **Preview:** `[PENDING — set at Phase 0]`

## Privacy and scripts

- **Trackers/scripts:** None (zero analytics, zero third-party ad scripts; essential `HttpOnly` session cookie only; Google Maps loads only on user click).
- **Privacy policy:** `/en/privacy` and `/bn/privacy` (built in Phase 1 / verified in Phase 12) · **Contact:** `[PENDING — owner contact before public launch]`

## License and credits

- **Site license:** MIT (see `LICENSE` file created at Phase 0).
- Third-party dependencies, fonts, and icon licences: see `docs/DECISIONS.md` (licence inventory).
