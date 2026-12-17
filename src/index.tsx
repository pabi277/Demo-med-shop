import { Hono } from 'hono';
import { html } from 'hono/html';
import type { Context } from 'hono';
import type { Child } from 'hono/jsx';
import { getDictionary, getLocalizedSuffix, isLocale } from './i18n';
import type { Locale } from './i18n';
import { DemoTokensPage, NotFoundPage, OverviewPage } from './components/pages';
import { getDemoCounts } from './db/seed';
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

type AppContext = Context<AppEnv>;

function renderHtml(c: AppContext, page: Child, status: 200 | 404 | 503 = 200) {
  return c.html(html`<!DOCTYPE html>${page}`, status);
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

app.get('/', (c) => c.redirect('/en/', 302));
app.get('/en', (c) => c.redirect('/en/', 301));
app.get('/bn', (c) => c.redirect('/bn/', 301));

app.get('/en/', async (c) => {
  const health = await readHealthSnapshot(c.env.DB);
  const messages = getDictionary('en');
  return renderHtml(
    c,
    <OverviewPage
      locale="en"
      messages={messages}
      origin={new URL(c.req.url).origin}
      isDemo={c.env.DEMO_MODE === 'true'}
      isPreview={c.env.ENVIRONMENT === 'preview'}
      health={health}
    />,
    health.ok ? 200 : 503,
  );
});

app.get('/bn/', async (c) => {
  const health = await readHealthSnapshot(c.env.DB);
  const messages = getDictionary('bn');
  return renderHtml(
    c,
    <OverviewPage
      locale="bn"
      messages={messages}
      origin={new URL(c.req.url).origin}
      isDemo={c.env.DEMO_MODE === 'true'}
      isPreview={c.env.ENVIRONMENT === 'preview'}
      health={health}
    />,
    health.ok ? 200 : 503,
  );
});

app.get('/demo-tokens', (c) => {
  if (!isPreviewDemo(c.env)) {
    return renderNotFound(c, 'en', '/demo-tokens');
  }
  c.header('X-Robots-Tag', 'noindex, nofollow');
  return c.redirect('/en/demo-tokens', 302);
});
app.get('/en/demo-tokens', (c) => renderTokens(c, 'en'));
app.get('/bn/demo-tokens', (c) => renderTokens(c, 'bn'));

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
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  const locale = isLocale(firstSegment) ? firstSegment : 'en';
  return renderNotFound(c, locale, pathname);
});

export default app;
