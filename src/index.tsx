import { Hono } from 'hono';
import { html } from 'hono/html';
import type { Context } from 'hono';
import type { Child } from 'hono/jsx';
import { getDictionary, getLocalizedSuffix, isLocale } from './i18n';
import type { Dictionary, Locale } from './i18n';
import { DemoTokensPage, NotFoundPage } from './components/pages';
import { HomePage } from './pages/home';
import { AboutPage } from './pages/about';
import { ServicesPage } from './pages/services';
import { PharmacyPage } from './pages/pharmacy';
import { FaqPage } from './pages/faq';
import { ContactPage } from './pages/contact';
import { getDb } from './db';
import { getDemoCounts, getIstDateOffset, seedDemoData } from './db/seed';
import {
  getClinicSettings,
  getDoctorSchedules,
  getTodayQueue,
  listDoctors,
  listServices,
  listSpecializations,
  saveContactInquiry,
  type ClinicSettingsRow,
  type DoctorListRow,
  type DoctorShiftRow,
  type QueueDoctorRow,
  type ServiceRow,
  type SpecializationRow,
} from './db/queries';
import {
  CONTACT_CONSENT_NOTICE_VERSION,
  CONTACT_CONSENT_PURPOSE,
  parseContactForm,
} from './lib/validation';
import type { AppEnv, Env, HealthSnapshot } from './types';

export async function readHealthSnapshot(d1: D1Database): Promise<HealthSnapshot> {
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

export function isPreviewDemo(env: Pick<Env, 'DEMO_MODE' | 'ENVIRONMENT'>): boolean {
  return env.DEMO_MODE === 'true' && env.ENVIRONMENT === 'preview';
}

/**
 * Demo-only region map: opened only after a visitor presses the load button on
 * the contact page, and clearly labelled as a demo region, not a clinic address.
 * Any server-provided map URL is restricted to an https Google Maps embed URL so
 * the client can never be pointed at an arbitrary host.
 */
export const DEMO_REGION_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d1885739.0!2d87.855!3d23.5!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1700000000000';
const ALLOWED_MAP_URL = /^https:\/\/(?:www\.)?google\.com\/maps\/embed\?[^\s"'<>]+$/;

export function isAllowedMapUrl(value: string | null | undefined): value is string {
  return typeof value === 'string' && ALLOWED_MAP_URL.test(value);
}

const app = new Hono<AppEnv>();

// Baseline security headers. X-Frame-Options / frame-ancestors stay omitted in
// dev/preview so cross-origin preview sandboxes (including Arena) can embed the
// site. A strict production CSP remains a Phase 12 hardening task.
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

// Subpages live at their canonical path without a trailing slash. A request with
// a stray trailing slash (except the localized home) is permanently redirected.
app.use('*', async (c, next) => {
  const method = c.req.method;
  if (method === 'GET' || method === 'HEAD') {
    const pathname = new URL(c.req.url).pathname;
    if (pathname.length > 1 && pathname.endsWith('/') && pathname !== '/en/' && pathname !== '/bn/') {
      const search = new URL(c.req.url).search;
      return c.redirect(`${pathname.replace(/\/+$/, '')}${search}`, 301);
    }
  }
  await next();
});

type AppContext = Context<AppEnv>;

function renderHtml(c: AppContext, page: Child, status: 200 | 404 | 422 | 503 = 200) {
  return c.html(html`<!DOCTYPE html>${page}`, status);
}

interface PageContext {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
}

function getPageContext(c: AppContext, locale: Locale): PageContext {
  return {
    locale,
    messages: getDictionary(locale),
    origin: new URL(c.req.url).origin,
    isDemo: c.env.DEMO_MODE === 'true',
    isPreview: c.env.ENVIRONMENT === 'preview',
  };
}

function renderNotFound(c: AppContext, locale: Locale, pathname: string) {
  const messages = getDictionary(locale);
  const suffix = isLocale(pathname.split('/').filter(Boolean)[0])
    ? getLocalizedSuffix(pathname)
    : '/';
  c.header('X-Robots-Tag', 'noindex, nofollow');
  return renderHtml(
    c,
    <NotFoundPage
      locale={locale}
      messages={messages}
      origin={new URL(c.req.url).origin}
      suffix={suffix}
      isDemo={c.env.DEMO_MODE === 'true'}
      isPreview={c.env.ENVIRONMENT === 'preview'}
    />,
    404,
  );
}

function renderTokens(c: AppContext, locale: Locale) {
  if (!isPreviewDemo(c.env)) {
    return renderNotFound(c, locale, `/${locale}/demo-tokens`);
  }

  c.header('X-Robots-Tag', 'noindex, nofollow');
  const messages = getDictionary(locale);
  return renderHtml(
    c,
    <DemoTokensPage
      locale={locale}
      messages={messages}
      origin={new URL(c.req.url).origin}
      isDemo={c.env.DEMO_MODE === 'true'}
      isPreview={c.env.ENVIRONMENT === 'preview'}
    />,
  );
}

interface HomeData {
  specializations: SpecializationRow[];
  doctors: DoctorListRow[];
  schedulesByDoctor: Map<number, DoctorShiftRow[]>;
  queue: QueueDoctorRow[];
  serviceCount: number;
  dataError: boolean;
}

export function filterDoctors(
  doctors: DoctorListRow[],
  query: string,
  specialtySlug: string,
  knownSpecialtySlugs: ReadonlySet<string>,
): DoctorListRow[] {
  const normalizedQuery = query.trim().toLowerCase();
  const knownSpecialty = knownSpecialtySlugs.has(specialtySlug) ? specialtySlug : '';
  return doctors.filter((doctor) => {
    if (knownSpecialty && doctor.specializationSlug !== knownSpecialty) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      doctor.nameEn,
      doctor.nameBn,
      doctor.qualification,
      doctor.specializationNameEn,
      doctor.specializationNameBn,
      doctor.specializationSlug,
      doctor.roomLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

async function loadHomeData(c: AppContext): Promise<HomeData> {
  try {
    const db = getDb(c.env.DB);
    const todayIso = getIstDateOffset(0);
    const [specializations, allDoctors, services, queue] = await Promise.all([
      listSpecializations(db),
      listDoctors(db),
      listServices(db),
      getTodayQueue(db, todayIso),
    ]);
    const schedulesByDoctor = await getDoctorSchedules(
      db,
      allDoctors.map((doctor) => doctor.id),
    );
    return {
      specializations,
      doctors: allDoctors,
      schedulesByDoctor,
      queue,
      serviceCount: services.length,
      dataError: false,
    };
  } catch {
    return {
      specializations: [],
      doctors: [],
      schedulesByDoctor: new Map(),
      queue: [],
      serviceCount: 0,
      dataError: true,
    };
  }
}

const EMPTY_SETTINGS: ClinicSettingsRow = {
  clinicNameEn: '',
  clinicNameBn: '',
  clinicTaglineEn: '',
  clinicTaglineBn: '',
  clinicAddressEn: '',
  clinicAddressBn: '',
  clinicPhoneEn: '',
  clinicPhoneBn: '',
  clinicEmailEn: '',
  clinicEmailBn: '',
  clinicHoursEn: '',
  clinicHoursBn: '',
  mapEmbedNoteEn: '',
  mapEmbedNoteBn: '',
  mapEmbedUrl: null,
};

async function loadSettings(c: AppContext): Promise<ClinicSettingsRow> {
  const allowDemoFallback = c.env.DEMO_MODE === 'true';
  try {
    const settings = await getClinicSettings(getDb(c.env.DB));
    // In demo mode (or when a verified URL is present), make the click-to-load
    // map facade available; the fallback is a clearly labelled demo region.
    const mapEmbedUrl = isAllowedMapUrl(settings.mapEmbedUrl)
      ? settings.mapEmbedUrl
      : allowDemoFallback
        ? DEMO_REGION_MAP_URL
        : null;
    return { ...settings, mapEmbedUrl };
  } catch {
    return {
      ...EMPTY_SETTINGS,
      mapEmbedUrl: allowDemoFallback ? DEMO_REGION_MAP_URL : null,
    };
  }
}

const PAGE_SUFFIXES = ['/about', '/services', '/pharmacy', '/faq', '/contact'] as const;

async function renderHome(c: AppContext, locale: Locale) {
  const url = new URL(c.req.url);
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 60);
  const requestedSpecialty = (url.searchParams.get('specialty') ?? '').trim().slice(0, 60);
  const page = getPageContext(c, locale);
  const data = await loadHomeData(c);

  // If the database is unreachable and the demo has not been seeded yet, fall
  // back to seeding it once so preview visitors see the sample directory.
  if (data.dataError && page.isDemo) {
    try {
      await seedDemoData(c.env.DB);
    } catch {
      // Ignore: the error state below already explains the situation.
    }
  }

  const knownSlugs = new Set(data.specializations.map((item) => item.slug));
  const knownSpecialty = knownSlugs.has(requestedSpecialty) ? requestedSpecialty : '';
  const filteredDoctors = filterDoctors(data.doctors, query, knownSpecialty, knownSlugs);

  return renderHtml(
    c,
    <HomePage
      {...page}
      searchQuery={query}
      selectedSpecialty={knownSpecialty}
      specializations={data.specializations}
      doctors={filteredDoctors}
      schedulesByDoctor={data.schedulesByDoctor}
      queue={data.queue}
      todayIso={getIstDateOffset(0)}
      dataError={data.dataError}
      serviceCount={data.serviceCount}
      totalDoctorCount={data.doctors.length}
    />,
    data.dataError ? 503 : 200,
  );
}

async function renderAbout(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  const settings = await loadSettings(c);
  return renderHtml(c, <AboutPage {...page} settings={settings} />);
}

async function renderServices(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  let services: ServiceRow[] = [];
  let failed = false;
  try {
    services = await listServices(getDb(c.env.DB));
  } catch {
    failed = true;
  }
  return renderHtml(
    c,
    <ServicesPage {...page} services={services} />,
    failed ? 503 : 200,
  );
}

function renderPharmacy(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  return renderHtml(c, <PharmacyPage {...page} />);
}

function renderFaq(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  return renderHtml(c, <FaqPage {...page} />);
}

function parseSentId(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed < 100_000_000 ? parsed : null;
}

async function renderContact(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  const settings = await loadSettings(c);
  const sentId = parseSentId(new URL(c.req.url).searchParams.get('sent'));
  return renderHtml(
    c,
    <ContactPage {...page} settings={settings} successId={sentId} />,
  );
}

async function handleContactSubmit(c: AppContext, locale: Locale) {
  const page = getPageContext(c, locale);
  const messages = page.messages;
  const settings = await loadSettings(c);

  let form: FormData;
  try {
    form = await c.req.formData();
  } catch {
    return renderHtml(
      c,
      <ContactPage
        {...page}
        settings={settings}
        formError={messages.contact.errors.generic}
      />,
      422,
    );
  }

  const result = parseContactForm(form, messages.contact.errors);

  // Honeypot filled: silently accept without storing anything.
  if (result.honeypot) {
    return c.redirect(`/${locale}/contact?sent=1`, 303);
  }

  if (!result.success || !result.data) {
    return renderHtml(
      c,
      <ContactPage
        {...page}
        settings={settings}
        values={result.values}
        fieldErrors={result.errors}
        formError={Object.keys(result.errors).length > 0 ? null : messages.contact.errors.generic}
      />,
      422,
    );
  }

  try {
    const db = getDb(c.env.DB);
    const saved = await saveContactInquiry(db, c.env.DB, result.data, {
      locale,
      noticeVersion: CONTACT_CONSENT_NOTICE_VERSION,
      purpose: CONTACT_CONSENT_PURPOSE,
    });
    return c.redirect(`/${locale}/contact?sent=${saved.inquiryId}#contact-form`, 303);
  } catch {
    return renderHtml(
      c,
      <ContactPage
        {...page}
        settings={settings}
        values={result.values}
        formError={messages.contact.errors.generic}
      />,
      503,
    );
  }
}

// ---- Redirects -------------------------------------------------------------

app.get('/', (c) => c.redirect('/en/', 302));
app.get('/en', (c) => c.redirect('/en/', 301));
app.get('/bn', (c) => c.redirect('/bn/', 301));

for (const suffix of PAGE_SUFFIXES) {
  app.get(suffix, (c) => c.redirect(`/en${suffix}`, 302));
}

app.get('/demo-tokens', (c) => {
  if (!isPreviewDemo(c.env)) {
    return renderNotFound(c, 'en', '/demo-tokens');
  }
  c.header('X-Robots-Tag', 'noindex, nofollow');
  return c.redirect('/en/demo-tokens', 302);
});

// ---- Localized public pages ------------------------------------------------

const pageHandlers: Array<{
  suffix: string;
  render: (c: AppContext, locale: Locale) => Response | Promise<Response>;
}> = [
  { suffix: '/about', render: renderAbout },
  { suffix: '/services', render: renderServices },
  { suffix: '/pharmacy', render: (c, locale) => renderPharmacy(c, locale) },
  { suffix: '/faq', render: (c, locale) => renderFaq(c, locale) },
  { suffix: '/contact', render: renderContact },
];

for (const locale of ['en', 'bn'] as const) {
  app.get(`/${locale}/`, (c) => renderHome(c, locale));
  app.get(`/${locale}/demo-tokens`, (c) => renderTokens(c, locale));

  for (const handler of pageHandlers) {
    app.get(`/${locale}${handler.suffix}`, (c) => handler.render(c, locale));
  }

  app.post(`/${locale}/contact`, (c) => handleContactSubmit(c, locale));
}

// ---- API -------------------------------------------------------------------

app.get('/api/health', async (c) => {
  const health = await readHealthSnapshot(c.env.DB);
  return c.json(
    {
      ok: health.ok,
      service: 'bhunia-medical-demo',
      phase: 1,
      version: '0.2.0',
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
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  const locale = isLocale(firstSegment) ? firstSegment : 'en';
  return renderNotFound(c, locale, pathname);
});

export default app;
