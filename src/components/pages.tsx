import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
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
