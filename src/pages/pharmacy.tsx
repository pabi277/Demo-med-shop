import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
import { Icon } from '../components/icons';
import { Badge, Button, Card } from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface PharmacyPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
}

export const PharmacyPage: FC<PharmacyPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
}) => {
  const copy = messages.pharmacy;

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/pharmacy"
      activeSuffix="/pharmacy"
      isDemo={isDemo}
      isPreview={isPreview}
      title={isDemo ? copy.titleDemo : copy.titleStandard}
      description={copy.description}
    >
      <main id="main-content" class="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        <header class="max-w-3xl">
          <Badge tone="warning">
            <Icon name="pill" size={14} class="mr-1.5" />
            {copy.eyebrow}
          </Badge>
          <h1
            id="page-heading"
            class="mt-4 text-3xl font-bold leading-tight tracking-tight text-navy-900 sm:text-4xl"
          >
            {copy.heading}
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{copy.intro}</p>
        </header>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Card title={copy.plannedHeading} titleId="pharmacy-planned-heading">
            <ul class="grid list-none gap-3 p-0">
              {copy.plannedItems.map((item, index) => (
                <li
                  key={`planned-${index}`}
                  class="flex items-start gap-2.5 text-sm leading-relaxed text-navy-900"
                >
                  <Icon name="circle-check" size={18} class="mt-0.5 shrink-0 text-green-800" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div class="grid gap-5">
            <Card title={copy.notHereHeading} titleId="pharmacy-not-here-heading">
              <p class="flex items-start gap-2.5 text-sm leading-relaxed text-navy-900">
                <Icon name="alert-circle" size={18} class="mt-0.5 shrink-0 text-warning" />
                <span>{copy.notHereBody}</span>
              </p>
            </Card>
            <Card title={copy.todayHeading} titleId="pharmacy-today-heading">
              <p class="text-sm leading-relaxed text-ink-muted">{copy.todayBody}</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <Button href={getLocalizedPath(locale, '/services')} variant="secondary">
                  {copy.ctaServices}
                </Button>
                <Button href={`${getLocalizedPath(locale, '/')}#find-doctor`} variant="secondary">
                  {copy.ctaDoctors}
                </Button>
                <Button href={getLocalizedPath(locale, '/contact')} variant="quiet">
                  {copy.ctaContact}
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <p
          role="note"
          class="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-xs leading-relaxed text-navy-800 sm:text-sm"
        >
          {messages.common.demoDataNotice}
        </p>
      </main>
    </SiteShell>
  );
};
