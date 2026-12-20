import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
import { FaqAccordion } from '../components/cards';
import { Icon } from '../components/icons';
import { Badge, Button } from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface FaqPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
}

export const FaqPage: FC<FaqPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
}) => {
  const copy = messages.faq;

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/faq"
      activeSuffix="/faq"
      isDemo={isDemo}
      isPreview={isPreview}
      title={isDemo ? copy.titleDemo : copy.titleStandard}
      description={copy.description}
    >
      <main id="main-content" class="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-7 sm:px-6 sm:py-10">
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

        <section aria-labelledby="faq-list-heading" class="min-w-0 space-y-4">
          <h2 id="faq-list-heading" class="sr-only">
            {copy.heading}
          </h2>
          <FaqAccordion items={copy.items} idPrefix="faq" openFirst />
          <p role="note" class="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-sm leading-relaxed text-navy-800">
            {copy.note}
          </p>
        </section>

        <section
          aria-labelledby="faq-cta-heading"
          class="flex flex-col items-start justify-between gap-4 rounded-2xl border border-navy-100 bg-navy-50 p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div class="max-w-xl">
            <h2 id="faq-cta-heading" class="text-lg font-bold text-navy-900">
              {copy.ctaTitle}
            </h2>
            <p class="mt-1 text-sm leading-relaxed text-ink-muted">{copy.ctaBody}</p>
          </div>
          <Button href={getLocalizedPath(locale, '/contact')} variant="primary">
            <Icon name="message-circle" size={17} />
            {messages.common.contactUs}
          </Button>
        </section>
      </main>
    </SiteShell>
  );
};
