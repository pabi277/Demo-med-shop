import { Hono } from 'hono';
import { html } from 'hono/html';
import type { FC } from 'hono/jsx';
import { getDemoCounts } from './db/seed';
import type { AppEnv } from './types';

type Locale = 'en' | 'bn';

interface HealthSnapshot {
  ok: boolean;
  dbConnected: boolean;
  tablesCount: number;
  counts: {
    specializations: number;
    doctors: number;
    services: number;
    appointments: number;
  } | null;
}

const COPY = {
  en: {
    title: 'Bhunia Medical (Demo) — Phase 0 Bootstrap',
    titleLive: 'Bhunia Medical — Phase 0 Bootstrap',
    description:
      'Bootstrap preview for Bhunia Medical smart healthcare and doctor appointment booking system (bilingual English and Bengali).',
    demoBanner:
      'DEMO MODE — Strictly synthetic sample data. No real patient records, clinic phone numbers, or live bookings.',
    brand: 'Bhunia Medical',
    demoPill: 'Demo',
    tagline: 'Smart Clinic & Doctor Appointment Booking',
    switchLabel: 'বাংলা',
    switchAria: 'Switch language to Bengali',
    switchHref: '/bn/',
    phaseBadge: 'Phase 0 · Bootstrap & Hello Deploy',
    heroHeading: 'Foundation is live and connected.',
    heroBody:
      'The Cloudflare Workers runtime, bilingual English/Bengali routing, custom Navy & Medical Green design tokens, and the 16-table Cloudflare D1 database schema are up and verified.',
    statusHeading: 'System Status (Live D1 Check)',
    dbLabel: 'Database (D1 SQLite)',
    dbOk: 'Connected',
    dbErr: 'Unavailable (run migrations)',
    tablesLabel: 'Schema tables',
    seedLabel: 'Sample dataset',
    seedReady: 'Seeded (synthetic)',
    seedEmpty: 'Not seeded yet',
    modeLabel: 'Runtime mode',
    modeDemo: 'DEMO_MODE=true',
    modeLive: 'Standard',
    metricSpecs: 'Specializations',
    metricDoctors: 'Sample doctors',
    metricServices: 'Services',
    metricAppts: 'Sample bookings',
    healthLink: 'Inspect /api/health JSON',
    nextHeading: 'What comes next',
    nextBody:
      'No placeholder buttons or dead links here. The full public website, visual slot booking, live queue display, and all four role dashboards roll out cleanly across Phases 0-D through 12.',
    roadmapItems: [
      'Phase 0-D — Design system, self-hosted Plus Jakarta Sans + Noto Sans Bengali fonts, Tabler icons, and shared shell.',
      'Phases 1–2 — Public website (Home, Doctors, Services, About, Contact, FAQ, Privacy) and AI face (/answers.html, /llms.txt).',
      'Phases 3–5 — Auth & 4-role RBAC, doctor schedules, and atomic double-booking-safe slot booking with printable slips.',
      'Phases 6–9 — Live token queue & TV display, plus Patient, Doctor, Receptionist, and Admin dashboards.',
      'Phases 10–12 — Simulated notifications, cash receipts & CSV exports, security audit, accessibility, and launch.',
    ],
    footerNote:
      'Bhunia Medical (Demo) · MIT License · Zero analytics trackers · Synthetic preview only.',
    notFoundTitle: 'Page not found — Bhunia Medical (Demo)',
    notFoundHeading: 'Page not found',
    notFoundBody:
      'Only the Phase 0 bootstrap routes (/en/, /bn/, /api/health, and /robots.txt) are live right now.',
    backHome: 'Return to English preview',
    skipLink: 'Skip to main content',
  },
  bn: {
    title: 'ভুঁইয়া মেডিকেল (ডেমো) — ফেজ ০ বুটস্ট্র্যাপ',
    titleLive: 'ভুঁইয়া মেডিকেল — ফেজ ০ বুটস্ট্র্যাপ',
    description:
      'ভুঁইয়া মেডিকেল স্মার্ট ক্লিনিক ও ডাক্তারের সিরিয়াল বুকিং সিস্টেমের বুটস্ট্র্যাপ প্রিভিউ (ইংরেজি ও বাংলা)।',
    demoBanner:
      'ডেমো মোড — সম্পূর্ণ কাল্পনিক নমুনা তথ্য। এখানে কোনো আসল রোগীর তথ্য, ক্লিনিকের ফোন নম্বর বা লাইভ বুকিং নেই।',
    brand: 'ভুঁইয়া মেডিকেল',
    demoPill: 'ডেমো',
    tagline: 'স্মার্ট ক্লিনিক ও ডাক্তারের সিরিয়াল বুকিং',
    switchLabel: 'English',
    switchAria: 'Switch language to English',
    switchHref: '/en/',
    phaseBadge: 'ফেজ ০ · বুটস্ট্র্যাপ ও হ্যালো ডিপ্লয়',
    heroHeading: 'মূল কাঠামো চালু ও সংযুক্ত হয়েছে।',
    heroBody:
      'ক্লাউডফ্লেয়ার ওয়ার্কার্স রানটাইম, ইংরেজি/বাংলা দ্বিভাষিক রাউটিং, নেভি ব্লু ও মেডিকেল গ্রিন ডিজাইন টোকেন এবং ১৬-টেবিলের D1 ডেটাবেস স্কিমা সফলভাবে যুক্ত হয়েছে।',
    statusHeading: 'সিস্টেম স্ট্যাটাস (লাইভ D1 যাচাই)',
    dbLabel: 'ডেটাবেস (D1 SQLite)',
    dbOk: 'সংযুক্ত',
    dbErr: 'সংযুক্ত নয় (মাইগ্রেশন চালান)',
    tablesLabel: 'স্কিমা টেবিল',
    seedLabel: 'নমুনা ডেটাসেট',
    seedReady: 'সিড করা আছে (নমুনা)',
    seedEmpty: 'এখনো সিড করা হয়নি',
    modeLabel: 'রানটাইম মোড',
    modeDemo: 'DEMO_MODE=true',
    modeLive: 'সাধারণ',
    metricSpecs: 'বিভাগসমূহ',
    metricDoctors: 'নমুনা ডাক্তার',
    metricServices: 'সেবাসমূহ',
    metricAppts: 'নমুনা বুকিং',
    healthLink: '/api/health JSON দেখুন',
    nextHeading: 'পরবর্তী ধাপসমূহ',
    nextBody:
      'এখানে কোনো অকার্যকর বাটন বা ভাঙা লিংক রাখা হয়নি। সম্পূর্ণ পাবলিক ওয়েবসাইট, ভিজ্যুয়াল স্লট বুকিং, লাইভ কিউ ডিসপ্লে এবং চারটি ড্যাশবোর্ড ফেজ ০-ডি থেকে ১২ পর্যন্ত ধাপে ধাপে তৈরি হবে।',
    roadmapItems: [
      'ফেজ ০-ডি — ডিজাইন সিস্টেম, সেলফ-হোস্টেড বাংলা ও ইংরেজি ফন্ট, আইকন এবং মূল লেআউট।',
      'ফেজ ১–২ — পাবলিক ওয়েবসাইট (হোম, ডাক্তার তালিকা, সেবা, আমাদের সম্পর্কে, যোগাযোগ, প্রশ্নোত্তর, গোপনীয়তা)।',
      'ফেজ ৩–৫ — লগইন ও ৪টি রোল-ভিত্তিক অনুমতি, ডাক্তারের সময়সূচি এবং ডাবল-বুকিং মুক্ত অনলাইন সিরিয়াল বুকিং।',
      'ফেজ ৬–৯ — লাইভ টোকেন কিউ ও টিভি ডিসপ্লে এবং রোগী, ডাক্তার, রিসেপশন ও অ্যাডমিন ড্যাশবোর্ড।',
      'ফেজ ১০–১২ — সিমুলেটেড নোটিফিকেশন, নগদ রসিদ ও রিপোর্ট, নিরাপত্তা অডিট এবং চূড়ান্ত প্রকাশ।',
    ],
    footerNote:
      'ভুঁইয়া মেডিকেল (ডেমো) · এমআইটি লাইসেন্স · কোনো অ্যানালিটিক্স ট্র্যাকার নেই · শুধুমাত্র নমুনা প্রিভিউ।',
    notFoundTitle: 'পৃষ্ঠাটি পাওয়া যায়নি — ভুঁইয়া মেডিকেল (ডেমো)',
    notFoundHeading: 'পৃষ্ঠাটি পাওয়া যায়নি',
    notFoundBody:
      'এই মুহূর্তে শুধুমাত্র ফেজ ০ বুটস্ট্র্যাপ রুটগুলো (/en/, /bn/, /api/health এবং /robots.txt) চালু রয়েছে।',
    backHome: 'বাংলা প্রিভিউতে ফিরে যান',
    skipLink: 'মূল বিষয়বস্তুতে যান',
  },
} as const;

async function readHealthSnapshot(d1: D1Database): Promise<HealthSnapshot> {
  try {
    const tablesRow = await d1
      .prepare(
        `SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'd1_%' AND name NOT LIKE '_cf_%'`,
      )
      .first<{ count: number }>();

    const tablesCount = Number(tablesRow?.count ?? 0);
    if (tablesCount < 16) {
      return {
        ok: true,
        dbConnected: true,
        tablesCount,
        counts: null,
      };
    }

    const demoCounts = await getDemoCounts(d1);
    return {
      ok: true,
      dbConnected: true,
      tablesCount,
      counts: {
        specializations: Number(demoCounts.specializations),
        doctors: Number(demoCounts.doctors),
        services: Number(demoCounts.services),
        appointments: Number(demoCounts.appointments),
      },
    };
  } catch {
    return {
      ok: false,
      dbConnected: false,
      tablesCount: 0,
      counts: null,
    };
  }
}

const BrandMark: FC = () => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    class="shrink-0"
  >
    <rect width="36" height="36" rx="10" fill="#0B2545" />
    <path
      d="M15.25 9.5C15.25 8.94772 15.6977 8.5 16.25 8.5H19.75C20.3023 8.5 20.75 8.94772 20.75 9.5V15.25H26.5C27.0523 15.25 27.5 15.6977 27.5 16.25V19.75C27.5 20.3023 27.0523 20.75 26.5 20.75H20.75V26.5C20.75 27.0523 20.3023 27.5 19.75 27.5H16.25C15.6977 27.5 15.25 27.0523 15.25 26.5V20.75H9.5C8.94772 20.75 8.5 20.3023 8.5 19.75V16.25C8.5 15.6977 8.94772 15.25 9.5 15.25H15.25V9.5Z"
      fill="#0E7A57"
    />
  </svg>
);

const HelloPage: FC<{
  locale: Locale;
  isDemo: boolean;
  health: HealthSnapshot;
}> = ({ locale, isDemo, health }) => {
  const t = COPY[locale];
  const isSeeded = (health.counts?.doctors ?? 0) > 0;

  return (
    <html lang={locale}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{isDemo ? t.title : t.titleLive}</title>
        <meta name="description" content={t.description} />
        <meta name="theme-color" content="#0B2545" />
        <link rel="stylesheet" href="/assets/app.css" />
      </head>
      <body class="min-h-screen flex flex-col bg-surface text-navy-900 antialiased">
        <a
          href="#main-content"
          class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-white"
        >
          {t.skipLink}
        </a>

        {isDemo ? (
          <div
            role="note"
            class="bg-warn-50 border-b border-amber-300 text-warn text-xs sm:text-sm font-medium px-4 py-2 text-center"
          >
            {t.demoBanner}
          </div>
        ) : null}

        <header class="bg-white border-b border-border">
          <div class="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
            <a
              href={`/${locale}/`}
              class="flex items-center gap-3 min-w-0 focus:outline-none focus:ring-2 focus:ring-navy-800 rounded-lg"
            >
              <BrandMark />
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-base sm:text-lg font-bold tracking-tight text-navy-900 truncate">
                    {t.brand}
                  </span>
                  {isDemo ? (
                    <span class="inline-flex items-center rounded-full bg-warn-50 border border-amber-300 px-2 py-0.5 text-xs font-semibold text-warn">
                      {t.demoPill}
                    </span>
                  ) : null}
                </div>
                <p class="text-xs text-ink-muted truncate">{t.tagline}</p>
              </div>
            </a>

            <nav aria-label="Language">
              <a
                href={t.switchHref}
                hreflang={locale === 'en' ? 'bn' : 'en'}
                aria-label={t.switchAria}
                class="inline-flex items-center justify-center rounded-lg border border-border-ui bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-50 focus:outline-none focus:ring-2 focus:ring-navy-800 min-h-11"
              >
                {t.switchLabel}
              </a>
            </nav>
          </div>
        </header>

        <main id="main-content" class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
          <section class="rounded-2xl bg-navy-900 text-white p-6 sm:p-10 shadow-sm">
            <p class="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1 text-xs font-semibold text-emerald-200 tracking-wide">
              <span
                class="inline-block w-2 h-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              {t.phaseBadge}
            </p>
            <h1 class="mt-4 text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
              {t.heroHeading}
            </h1>
            <p class="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              {t.heroBody}
            </p>
          </section>

          <section
            aria-labelledby="status-heading"
            class="rounded-2xl bg-white border border-border p-6 shadow-sm"
          >
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="status-heading"
                class="text-lg font-bold text-navy-900"
              >
                {t.statusHeading}
              </h2>
              <a
                href="/api/health"
                class="text-sm font-semibold text-green-800 underline underline-offset-4 hover:text-navy-900 focus:outline-none focus:ring-2 focus:ring-green-700 rounded"
              >
                {t.healthLink}
              </a>
            </div>

            <dl class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div class="rounded-xl bg-surface border border-border p-3.5">
                <dt class="text-xs font-medium text-ink-muted">{t.dbLabel}</dt>
                <dd
                  class={`mt-1 text-sm font-bold ${
                    health.dbConnected ? 'text-green-800' : 'text-error'
                  }`}
                >
                  {health.dbConnected ? t.dbOk : t.dbErr}
                </dd>
              </div>
              <div class="rounded-xl bg-surface border border-border p-3.5">
                <dt class="text-xs font-medium text-ink-muted">{t.tablesLabel}</dt>
                <dd class="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                  {health.tablesCount} / 16
                </dd>
              </div>
              <div class="rounded-xl bg-surface border border-border p-3.5">
                <dt class="text-xs font-medium text-ink-muted">{t.seedLabel}</dt>
                <dd class="mt-1 text-sm font-bold text-navy-900">
                  {isSeeded ? t.seedReady : t.seedEmpty}
                </dd>
              </div>
              <div class="rounded-xl bg-surface border border-border p-3.5">
                <dt class="text-xs font-medium text-ink-muted">{t.modeLabel}</dt>
                <dd class="mt-1 text-sm font-bold text-navy-900">
                  {isDemo ? t.modeDemo : t.modeLive}
                </dd>
              </div>
            </dl>

            {health.counts ? (
              <dl class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="rounded-xl bg-green-50 border border-emerald-200 p-3.5 text-center">
                  <dt class="text-xs font-medium text-green-800">{t.metricSpecs}</dt>
                  <dd class="mt-1 text-2xl font-bold text-navy-900 tabular-nums">
                    {health.counts.specializations}
                  </dd>
                </div>
                <div class="rounded-xl bg-green-50 border border-emerald-200 p-3.5 text-center">
                  <dt class="text-xs font-medium text-green-800">{t.metricDoctors}</dt>
                  <dd class="mt-1 text-2xl font-bold text-navy-900 tabular-nums">
                    {health.counts.doctors}
                  </dd>
                </div>
                <div class="rounded-xl bg-green-50 border border-emerald-200 p-3.5 text-center">
                  <dt class="text-xs font-medium text-green-800">{t.metricServices}</dt>
                  <dd class="mt-1 text-2xl font-bold text-navy-900 tabular-nums">
                    {health.counts.services}
                  </dd>
                </div>
                <div class="rounded-xl bg-green-50 border border-emerald-200 p-3.5 text-center">
                  <dt class="text-xs font-medium text-green-800">{t.metricAppts}</dt>
                  <dd class="mt-1 text-2xl font-bold text-navy-900 tabular-nums">
                    {health.counts.appointments}
                  </dd>
                </div>
              </dl>
            ) : null}
          </section>

          <section
            aria-labelledby="next-heading"
            class="rounded-2xl bg-white border border-border p-6 shadow-sm"
          >
            <h2 id="next-heading" class="text-lg font-bold text-navy-900">
              {t.nextHeading}
            </h2>
            <p class="mt-2 text-sm text-ink-muted leading-relaxed">{t.nextBody}</p>
            <ul class="mt-4 space-y-2.5 text-sm text-navy-900">
              {t.roadmapItems.map((item) => (
                <li class="flex items-start gap-2.5">
                  <span
                    class="mt-1.5 inline-block w-2 h-2 rounded-full bg-green-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer class="bg-white border-t border-border mt-auto">
          <div class="max-w-4xl mx-auto px-4 sm:px-6 py-4 text-xs text-ink-muted text-center">
            {t.footerNote}
          </div>
        </footer>
      </body>
    </html>
  );
};

const app = new Hono<AppEnv>();

// Baseline security headers. Note: X-Frame-Options / frame-ancestors are omitted
// during dev/preview so cross-origin preview sandboxes (e.g., Arena live preview)
// can embed the preview iframe; strict production CSP ships in Phase 12.
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

app.use('/api/*', async (c, next) => {
  await next();
  c.header('X-Robots-Tag', 'noindex, nofollow');
  c.header('Cache-Control', 'no-store');
});

app.get('/', (c) => c.redirect('/en/', 302));
app.get('/en', (c) => c.redirect('/en/', 301));
app.get('/bn', (c) => c.redirect('/bn/', 301));

app.get('/en/', async (c) => {
  const isDemo = c.env.DEMO_MODE === 'true';
  const health = await readHealthSnapshot(c.env.DB);
  return c.html(
    html`<!DOCTYPE html>${(
      <HelloPage locale="en" isDemo={isDemo} health={health} />
    )}`,
    health.ok ? 200 : 503,
  );
});

app.get('/bn/', async (c) => {
  const isDemo = c.env.DEMO_MODE === 'true';
  const health = await readHealthSnapshot(c.env.DB);
  return c.html(
    html`<!DOCTYPE html>${(
      <HelloPage locale="bn" isDemo={isDemo} health={health} />
    )}`,
    health.ok ? 200 : 503,
  );
});

app.get('/api/health', async (c) => {
  const health = await readHealthSnapshot(c.env.DB);
  return c.json(
    {
      ok: health.ok,
      service: 'bhunia-medical-demo',
      phase: 0,
      version: '0.1.0',
      environment: c.env.ENVIRONMENT || 'preview',
      demoMode: c.env.DEMO_MODE === 'true',
      timestamp: new Date().toISOString(),
      db: {
        connected: health.dbConnected,
        tablesCount: health.tablesCount,
        counts: health.counts,
      },
    },
    health.ok ? 200 : 503,
  );
});

app.notFound((c) => {
  const pathname = new URL(c.req.url).pathname;
  if (pathname.startsWith('/api/')) {
    c.header('X-Robots-Tag', 'noindex, nofollow');
    return c.json({ ok: false, error: 'Not found' }, 404);
  }
  const locale: Locale = pathname.startsWith('/bn') ? 'bn' : 'en';
  const t = COPY[locale];
  return c.html(
    html`<!DOCTYPE html><html lang="${locale}">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${t.notFoundTitle}</title>
        <link rel="stylesheet" href="/assets/app.css" />
      </head>
      <body class="min-h-screen flex items-center justify-center bg-surface text-navy-900 p-6">
        <main class="max-w-md w-full rounded-2xl bg-white border border-border p-6 text-center shadow-sm">
          <h1 class="text-2xl font-bold text-navy-900">${t.notFoundHeading}</h1>
          <p class="mt-2 text-sm text-ink-muted">${t.notFoundBody}</p>
          <a
            href="/${locale}/"
            class="mt-5 inline-flex items-center justify-center rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
          >
            ${t.backHome}
          </a>
        </main>
      </body>
    </html>`,
    404,
  );
});

export default app;
