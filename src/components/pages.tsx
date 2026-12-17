import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
import type { HealthSnapshot } from '../types';
import { Icon } from './icons';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  InputField,
  LoadingState,
} from './primitives';
import { SiteShell } from './site-shell';

interface SharedPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
}

export const OverviewPage: FC<SharedPageProps & { health: HealthSnapshot }> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  health,
}) => {
  const copy = messages.overview;
  const seeded = (health.counts?.doctors ?? 0) > 0;

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/"
      isDemo={isDemo}
      isPreview={isPreview}
      title={isDemo ? copy.titleDemo : copy.titleStandard}
      description={copy.description}
    >
      <main id="main-content" class="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-7 sm:px-6 sm:py-10">
        <section class="overflow-hidden rounded-3xl bg-navy-900 p-6 text-white shadow-card sm:p-10">
          <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div class="max-w-3xl">
              <p class="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1.5 text-xs font-bold tracking-wide text-green-100">
                <Icon name="heart-rate-monitor" size={17} />
                {copy.phaseBadge}
              </p>
              <h1 class="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                {copy.heroHeading}
              </h1>
              <p class="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {copy.heroBody}
              </p>
            </div>
            <div class="flex flex-wrap gap-3">
              {isPreview && isDemo ? (
                <Button href={getLocalizedPath(locale, '/demo-tokens')} variant="secondary">
                  {copy.designKitLink}
                  <Icon name="arrow-up-right" size={17} />
                </Button>
              ) : null}
              <Button href="/api/health" variant="secondary">
                {copy.healthLink}
              </Button>
            </div>
          </div>
        </section>

        <Card title={copy.statusHeading} titleId="system-status-heading">
          <dl class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div class="rounded-xl border border-border bg-surface p-4">
              <dt class="text-xs font-medium text-ink-muted">{copy.databaseLabel}</dt>
              <dd class="mt-2">
                <Badge tone={health.dbConnected ? 'success' : 'error'}>
                  {health.dbConnected ? copy.databaseConnected : copy.databaseUnavailable}
                </Badge>
              </dd>
            </div>
            <div class="rounded-xl border border-border bg-surface p-4">
              <dt class="text-xs font-medium text-ink-muted">{copy.tablesLabel}</dt>
              <dd class="mt-2 text-lg font-bold tabular-nums text-navy-900">
                {health.tablesCount} / 16
              </dd>
            </div>
            <div class="rounded-xl border border-border bg-surface p-4">
              <dt class="text-xs font-medium text-ink-muted">{copy.seedLabel}</dt>
              <dd class="mt-2 text-sm font-bold text-navy-900">
                {seeded ? copy.seeded : copy.notSeeded}
              </dd>
            </div>
            <div class="rounded-xl border border-border bg-surface p-4">
              <dt class="text-xs font-medium text-ink-muted">{copy.runtimeLabel}</dt>
              <dd class="mt-2 text-sm font-bold text-navy-900">
                {isDemo ? copy.runtimeDemo : copy.runtimeStandard}
              </dd>
            </div>
          </dl>

          {health.counts ? (
            <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [copy.metricSpecializations, health.counts.specializations],
                [copy.metricDoctors, health.counts.doctors],
                [copy.metricServices, health.counts.services],
                [copy.metricBookings, health.counts.appointments],
              ].map(([label, count], index) => (
                <div
                  key={`metric-${index}`}
                  class="rounded-xl border border-green-200 bg-green-50 p-4 text-center"
                >
                  <dt class="text-xs font-medium text-green-800">{label}</dt>
                  <dd class="mt-1 text-2xl font-bold tabular-nums text-navy-900">
                    {count}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <div class="mt-4">
              <EmptyState title={copy.notSeeded} body={copy.nextBody} />
            </div>
          )}
        </Card>

        <Card title={copy.nextHeading} titleId="foundation-note-heading">
          <p class="text-sm leading-relaxed text-ink-muted">{copy.nextBody}</p>
          <ul class="mt-4 grid gap-3 text-sm leading-relaxed text-navy-900 sm:grid-cols-3">
            {copy.roadmapItems.map((item, index) => (
              <li
                key={`roadmap-${index}`}
                class="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-4"
              >
                <Icon name="check" size={18} class="mt-0.5 shrink-0 text-green-800" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </main>
    </SiteShell>
  );
};

interface SwatchProps {
  name: string;
  hex: string;
  colorClass: string;
}

const TokenSwatch: FC<SwatchProps> = ({ name, hex, colorClass }) => (
  <div class="flex items-center gap-3 rounded-xl border border-border bg-white p-3">
    <span class={`h-11 w-11 shrink-0 rounded-lg border border-border ${colorClass}`} aria-hidden="true" />
    <span class="min-w-0">
      <span class="block text-sm font-semibold leading-snug text-navy-900">{name}</span>
      <span class="block text-xs tabular-nums text-ink-muted">{hex}</span>
    </span>
  </div>
);

export const DemoTokensPage: FC<SharedPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
}) => {
  const copy = messages.tokens;
  const swatches: SwatchProps[] = [
    { name: copy.paletteNavy, hex: '#0B2545', colorClass: 'bg-navy-900' },
    { name: copy.paletteGreen, hex: '#0E7A57', colorClass: 'bg-green-700' },
    { name: copy.paletteWhite, hex: '#FFFFFF', colorClass: 'bg-white' },
    { name: copy.paletteSurface, hex: '#F6F9FC', colorClass: 'bg-surface' },
    { name: copy.paletteInk, hex: '#475569', colorClass: 'bg-ink-muted' },
    { name: copy.paletteBorder, hex: '#CBD5E1', colorClass: 'bg-border' },
    { name: copy.paletteWarning, hex: '#FFFBEB', colorClass: 'bg-warning-50' },
    { name: copy.paletteError, hex: '#FEF2F2', colorClass: 'bg-error-50' },
  ];

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/demo-tokens"
      isDemo={isDemo}
      isPreview={isPreview}
      title={copy.title}
      description={copy.description}
      noindex
    >
      <main id="main-content" class="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-7 sm:px-6 sm:py-10">
        <header class="max-w-3xl">
          <Badge tone="info">{copy.eyebrow}</Badge>
          <h1 class="mt-4 text-3xl font-bold leading-tight tracking-tight text-navy-900 sm:text-4xl">
            {copy.heading}
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {copy.introduction}
          </p>
        </header>

        <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card
            id="palette"
            title={copy.paletteHeading}
            titleId="palette-heading"
            description={copy.paletteIntro}
          >
            <div class="grid gap-2 sm:grid-cols-2">
              {swatches.map((swatch) => (
                <TokenSwatch
                  key={swatch.hex}
                  name={swatch.name}
                  hex={swatch.hex}
                  colorClass={swatch.colorClass}
                />
              ))}
            </div>
          </Card>

          <Card
            id="component-buttons"
            title={copy.componentsHeading}
            titleId="components-heading"
          >
            <section aria-labelledby="buttons-heading">
              <h3 id="buttons-heading" class="text-sm font-bold text-navy-900">
                {copy.buttonsHeading}
              </h3>
              <div class="mt-3 flex flex-wrap gap-2">
                <Button href={getLocalizedPath(locale, '/')}>{copy.primaryButton}</Button>
                <Button href="#form-controls" variant="secondary">
                  {copy.secondaryButton}
                </Button>
                <Button href="#page-states" variant="quiet">
                  {copy.quietButton}
                </Button>
              </div>
            </section>
            <section class="mt-5" aria-labelledby="badges-heading">
              <h3 id="badges-heading" class="text-sm font-bold text-navy-900">
                {copy.badgesHeading}
              </h3>
              <div class="mt-3 flex flex-wrap gap-2">
                <Badge tone="success">{copy.badgeSuccess}</Badge>
                <Badge tone="info">{copy.badgeInfo}</Badge>
                <Badge tone="warning">{copy.badgeWarning}</Badge>
                <Badge tone="error">{copy.badgeError}</Badge>
              </div>
            </section>
          </Card>

          <Card
            id="form-controls"
            title={copy.formHeading}
            titleId="form-heading"
          >
            <InputField
              id="synthetic-example"
              label={copy.inputLabel}
              value={copy.inputValue}
              hint={copy.inputHelp}
              error={copy.inputError}
              readOnly
            />
          </Card>

          <Card
            id="table-pattern"
            title={copy.tableHeading}
            titleId="table-heading"
            description={copy.tableCaption}
          >
            <DataTable
              caption={copy.tableCaption}
              columns={[
                { key: 'token', label: copy.tableToken },
                { key: 'status', label: copy.tableStatus },
                { key: 'note', label: copy.tableNote },
              ]}
              rows={[
                { token: 'Token 07', status: copy.tableWaiting, note: '—' },
                { token: 'Token 08', status: copy.tableReady, note: '—' },
              ]}
            />
          </Card>

          <Card
            id="alerts"
            title={copy.alertsHeading}
            titleId="alerts-heading"
          >
            <div class="grid gap-3">
              <Alert tone="info" title={copy.alertInfoTitle}>
                {copy.alertInfoBody}
              </Alert>
              <Alert tone="warning" title={copy.alertWarningTitle}>
                {copy.alertWarningBody}
              </Alert>
              <Alert tone="error" title={copy.alertErrorTitle}>
                {copy.alertErrorBody}
              </Alert>
            </div>
          </Card>

          <Card
            id="page-states"
            title={copy.statesHeading}
            titleId="states-heading"
          >
            <div class="grid gap-3">
              <LoadingState label={copy.loading} />
              <EmptyState title={copy.emptyHeading} body={copy.emptyBody} />
              <ErrorState title={copy.errorHeading} body={copy.errorBody} />
            </div>
          </Card>
        </div>

        <p role="note" class="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-sm leading-relaxed text-navy-800">
          {copy.closingNote}
        </p>
      </main>
    </SiteShell>
  );
};

export const NotFoundPage: FC<SharedPageProps & { suffix: string }> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  suffix,
}) => (
  <SiteShell
    locale={locale}
    messages={messages}
    origin={origin}
    suffix={suffix}
    isDemo={isDemo}
    isPreview={isPreview}
    title={messages.notFound.title}
    description={messages.notFound.body}
    noindex
  >
    <main id="main-content" class="flex flex-1 items-center justify-center px-4 py-12">
      <Card title={messages.notFound.heading} titleId="not-found-heading" class="w-full max-w-lg text-center">
        <p class="text-sm leading-relaxed text-ink-muted">{messages.notFound.body}</p>
        <div class="mt-5 flex justify-center">
          <Button href={getLocalizedPath(locale, '/')}>{messages.notFound.backHome}</Button>
        </div>
      </Card>
    </main>
  </SiteShell>
);
