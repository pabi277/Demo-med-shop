import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
import type { ServiceRow } from '../db/queries';
import { SectionHeading, ServiceCard } from '../components/cards';
import { Icon } from '../components/icons';
import { Badge, Button, EmptyState } from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface ServicesPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
  services: ServiceRow[];
}

export const ServicesPage: FC<ServicesPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  services,
}) => {
  const copy = messages.services;
  const primary = services.filter((service) => service.tier === 'primary');
  const secondary = services.filter((service) => service.tier === 'secondary');

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/services"
      activeSuffix="/services"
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

        <section aria-labelledby="primary-services-heading" class="min-w-0 space-y-4">
          <SectionHeading id="primary-services-heading" heading={copy.primaryHeading} />
          {primary.length > 0 ? (
            <ul class="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {primary.map((service) => (
                <li key={service.id} class="min-w-0">
                  <ServiceCard service={service} locale={locale} messages={messages} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={messages.common.loadFailedHeading} body={messages.common.loadFailedBody} />
          )}
        </section>

        <section aria-labelledby="secondary-services-heading" class="min-w-0 space-y-4">
          <SectionHeading
            id="secondary-services-heading"
            heading={copy.secondaryHeading}
            intro={copy.secondaryIntro}
          />
          {secondary.length > 0 ? (
            <ul class="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
              {secondary.map((service) => (
                <li key={service.id} class="min-w-0">
                  <ServiceCard service={service} locale={locale} messages={messages} compact />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={messages.common.loadFailedHeading} body={messages.common.loadFailedBody} />
          )}
          <div>
            <Button href={getLocalizedPath(locale, '/pharmacy')} variant="quiet">
              <Icon name="pill" size={17} />
              {copy.pharmacyLink}
              <Icon name="arrow-right" size={16} />
            </Button>
          </div>
        </section>

        <p role="note" class="rounded-xl border border-warning-border bg-warning-50 px-4 py-3 text-xs leading-relaxed text-warning sm:text-sm">
          {copy.sampleNote}
        </p>

        <section
          aria-labelledby="services-cta-heading"
          class="flex flex-col items-start justify-between gap-4 rounded-2xl border border-navy-100 bg-navy-50 p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div class="max-w-xl">
            <h2 id="services-cta-heading" class="text-lg font-bold text-navy-900">
              {copy.ctaHeading}
            </h2>
            <p class="mt-1 text-sm leading-relaxed text-ink-muted">{copy.ctaBody}</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <Button href={`${getLocalizedPath(locale, '/')}#find-doctor`} variant="primary">
              <Icon name="search" size={17} />
              {copy.ctaFind}
            </Button>
            <Button href={getLocalizedPath(locale, '/contact')} variant="secondary">
              <Icon name="message-circle" size={17} />
              {copy.ctaContact}
            </Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
};
