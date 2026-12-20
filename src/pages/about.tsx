import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath, pickLocalized } from '../i18n';
import type { ClinicSettingsRow } from '../db/queries';
import { SectionHeading } from '../components/cards';
import { Icon, type IconName } from '../components/icons';
import { Badge, Button, Card } from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface AboutPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
  settings: ClinicSettingsRow;
}

export const AboutPage: FC<AboutPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  settings,
}) => {
  const copy = messages.about;
  const clinicName = pickLocalized(settings, 'clinicName', locale);
  const clinicAddress = pickLocalized(settings, 'clinicAddress', locale);
  const clinicPhone = pickLocalized(settings, 'clinicPhone', locale);
  const clinicEmail = pickLocalized(settings, 'clinicEmail', locale);
  const clinicHours = pickLocalized(settings, 'clinicHours', locale);
  const pillarIcons: readonly IconName[] = ['stethoscope', 'shield-check', 'heart-handshake'];

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/about"
      activeSuffix="/about"
      isDemo={isDemo}
      isPreview={isPreview}
      title={isDemo ? copy.titleDemo : copy.titleStandard}
      description={copy.description}
    >
      <main id="main-content" class="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        <header class="max-w-3xl">
          <Badge tone="info">{copy.eyebrow}</Badge>
          <h1
            id="page-heading"
            class="mt-4 text-3xl font-bold leading-tight tracking-tight text-navy-900 sm:text-4xl"
          >
            {copy.heading}
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{copy.intro}</p>
        </header>

        <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Card
            id="clinic-facts"
            title={copy.clinicHeading}
            titleId="clinic-facts-heading"
            description={copy.clinicNote}
          >
            <dl class="grid gap-3">
              {[
                { label: copy.labels.name, value: clinicName, icon: 'building-hospital' as IconName },
                { label: copy.labels.address, value: clinicAddress, icon: 'map-pin' as IconName },
                { label: copy.labels.phone, value: clinicPhone, icon: 'phone' as IconName },
                { label: copy.labels.email, value: clinicEmail, icon: 'mail' as IconName },
                { label: copy.labels.hours, value: clinicHours, icon: 'clock' as IconName },
              ].map((row) => (
                <div key={row.label} class="rounded-xl border border-border bg-surface p-3.5">
                  <dt class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    <Icon name={row.icon} size={17} class="shrink-0 text-green-800" />
                    <span>{row.label}</span>
                  </dt>
                  <dd class="mt-1 break-words text-sm font-semibold leading-relaxed text-navy-900">
                    {row.value || messages.common.notRecorded}
                  </dd>
                </div>
              ))}
            </dl>
            <p class="mt-3 inline-flex items-start gap-2 rounded-xl border border-warning-border bg-warning-50 px-3 py-2 text-xs leading-relaxed text-warning">
              <Icon name="alert-circle" size={16} class="mt-0.5 shrink-0" />
              {messages.common.demoDataNotice}
            </p>
          </Card>

          <Card
            id="care-pillars"
            title={copy.pillarsHeading}
            titleId="pillars-heading"
          >
            <ul class="grid list-none gap-3 p-0">
              {copy.pillars.map((pillar, index) => (
                <li key={`pillar-${index}`} class="flex items-start gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800">
                    <Icon name={pillarIcons[index % pillarIcons.length] ?? 'heartbeat'} size={20} />
                  </span>
                  <div class="min-w-0">
                    <h3 class="text-sm font-bold leading-snug text-navy-900">{pillar.title}</h3>
                    <p class="mt-1 text-sm leading-relaxed text-ink-muted">{pillar.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <section aria-labelledby="status-heading" class="min-w-0">
          <SectionHeading id="status-heading" heading={copy.statusHeading} />
          <div class="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card title={copy.liveHeading} titleId="live-heading">
              <ul class="grid list-none gap-2.5 p-0">
                {copy.liveItems.map((item, index) => (
                  <li key={`live-${index}`} class="flex items-start gap-2.5 text-sm leading-relaxed text-navy-900">
                    <Icon name="circle-check" size={18} class="mt-0.5 shrink-0 text-green-800" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title={copy.plannedHeading} titleId="planned-heading">
              <ul class="grid list-none gap-2.5 p-0">
                {copy.plannedItems.map((item, index) => (
                  <li key={`planned-${index}`} class="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted">
                    <Icon name="calendar-event" size={18} class="mt-0.5 shrink-0 text-navy-800" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>

        <section
          aria-labelledby="about-cta-heading"
          class="flex flex-col items-start justify-between gap-4 rounded-2xl border border-navy-100 bg-navy-50 p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div class="max-w-xl">
            <h2 id="about-cta-heading" class="text-lg font-bold text-navy-900">
              {copy.ctaTitle}
            </h2>
            <p class="mt-1 text-sm leading-relaxed text-ink-muted">{copy.ctaBody}</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <Button href={getLocalizedPath(locale, '/services')} variant="primary">
              {messages.nav.services}
              <Icon name="arrow-right" size={17} />
            </Button>
            <Button href={getLocalizedPath(locale, '/contact')} variant="secondary">
              <Icon name="message-circle" size={17} />
              {messages.common.contactUs}
            </Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
};
