import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath, pickLocalized } from '../i18n';
import type { ClinicSettingsRow } from '../db/queries';
import type { ContactFieldErrors, ContactFormValues } from '../lib/validation';
import { Icon } from '../components/icons';
import {
  Alert,
  Badge,
  Button,
  Card,
  CheckboxField,
  InputField,
  TextareaField,
} from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface ContactPageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
  settings: ClinicSettingsRow;
  values?: ContactFormValues;
  fieldErrors?: ContactFieldErrors;
  formError?: string | null;
  successId?: number | null;
}

const emptyValues: ContactFormValues = {
  name: '',
  mobile: '',
  email: '',
  message: '',
  consent: false,
};

export const ContactPage: FC<ContactPageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  settings,
  values = emptyValues,
  fieldErrors = {},
  formError = null,
  successId = null,
}) => {
  const copy = messages.contact;
  const clinicAddress = pickLocalized(settings, 'clinicAddress', locale);
  const clinicPhone = pickLocalized(settings, 'clinicPhone', locale);
  const clinicEmail = pickLocalized(settings, 'clinicEmail', locale);
  const clinicHours = pickLocalized(settings, 'clinicHours', locale);
  const mapNote = pickLocalized(settings, 'mapEmbedNote', locale);
  const mapUrl = settings.mapEmbedUrl;
  const hasErrors = Object.keys(fieldErrors).length > 0 || Boolean(formError);
  const successText = successId
    ? copy.successBody.replace('{id}', String(successId))
    : '';

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/contact"
      activeSuffix="/contact"
      isDemo={isDemo}
      isPreview={isPreview}
      title={isDemo ? copy.titleDemo : copy.titleStandard}
      description={copy.description}
      scriptSrc="/assets/site.js"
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

        <div class="grid grid-cols-1 gap-5 lg:grid-cols-5">
          <div class="min-w-0 space-y-5 lg:col-span-2">
            <Card
              id="demo-contact-info"
              title={copy.infoHeading}
              titleId="contact-info-heading"
              description={copy.infoNote}
            >
              <dl class="grid gap-3">
                {[
                  { label: copy.labels.address, value: clinicAddress, icon: 'map-pin' as const },
                  { label: copy.labels.phone, value: clinicPhone, icon: 'phone' as const },
                  { label: copy.labels.email, value: clinicEmail, icon: 'mail' as const },
                  { label: copy.labels.hours, value: clinicHours, icon: 'clock' as const },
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
            </Card>

            <Card id="map-preview" title={copy.mapHeading} titleId="map-heading">
              <p class="text-sm leading-relaxed text-ink-muted">{copy.mapIntro}</p>
              {mapUrl ? (
                <div class="mt-4" data-map-facade data-map-url={mapUrl}>
                  <div
                    data-map-frame
                    class="flex min-h-56 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-ui bg-navy-50 p-5 text-center"
                  >
                    <Icon name="map" size={28} class="text-navy-800" />
                    <p class="text-sm font-bold text-navy-900">{copy.mapPlaceholderTitle}</p>
                    <p class="max-w-sm text-xs leading-relaxed text-ink-muted">
                      {copy.mapPlaceholderBody}
                    </p>
                  </div>
                  <p class="mt-3">
                    <Button
                      type="button"
                      variant="secondary"
                      attrs={{
                        'data-map-open': '1',
                        'data-map-label': copy.mapLoadButton,
                        'data-map-title': copy.mapHeading,
                      }}
                    >
                      <Icon name="map-pin" size={17} />
                      {copy.mapLoadButton}
                    </Button>
                  </p>
                  <p data-map-hint class="mt-2 text-xs leading-relaxed text-ink-muted">
                    {copy.mapLoadHint}
                  </p>
                  <p data-map-loaded-note class="mt-2 hidden text-xs leading-relaxed text-ink-muted">
                    {copy.mapLoadedNote}
                  </p>
                </div>
              ) : (
                <div class="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-ink-muted">
                  <Icon name="map-pin" size={18} class="mt-0.5 shrink-0 text-navy-800" />
                  <span>
                    <span class="block font-semibold text-navy-900">{copy.mapPending}</span>
                    <span class="mt-1 block">{mapNote}</span>
                  </span>
                </div>
              )}
            </Card>
          </div>

          <div class="min-w-0 lg:col-span-3">
            <Card
              id="contact-form"
              title={copy.formHeading}
              titleId="contact-form-heading"
              description={copy.formIntro}
            >
              {successId ? (
                <div class="mb-4" role="status">
                  <Alert tone="success" title={copy.successTitle}>
                    {successText}
                  </Alert>
                </div>
              ) : null}

              {hasErrors ? (
                <div class="mb-4" role="alert">
                  <Alert tone="error" title={copy.errors.summary}>
                    {formError ?? copy.errors.summaryBody}
                  </Alert>
                </div>
              ) : null}

              <form
                method="post"
                action={getLocalizedPath(locale, '/contact')}
                novalidate
                class="grid gap-4"
              >
                <InputField
                  id="contact-name"
                  name="name"
                  label={copy.nameLabel}
                  placeholder={copy.namePlaceholder}
                  value={values.name}
                  error={fieldErrors.name}
                  required
                  maxLength={80}
                  autocomplete="name"
                />
                <InputField
                  id="contact-mobile"
                  name="mobile"
                  type="tel"
                  label={copy.mobileLabel}
                  placeholder="98765 43210"
                  hint={copy.mobileHint}
                  value={values.mobile}
                  error={fieldErrors.mobile}
                  required
                  maxLength={24}
                  inputMode="tel"
                  autocomplete="tel"
                />
                <InputField
                  id="contact-email"
                  name="email"
                  type="email"
                  label={copy.emailLabel}
                  placeholder="visitor@demo.invalid"
                  hint={copy.emailHint}
                  value={values.email}
                  error={fieldErrors.email}
                  maxLength={120}
                  inputMode="email"
                  autocomplete="email"
                />
                <TextareaField
                  id="contact-message"
                  name="message"
                  label={copy.messageLabel}
                  placeholder={copy.messagePlaceholder}
                  hint={copy.messageHint}
                  value={values.message}
                  error={fieldErrors.message}
                  required
                  rows={5}
                  maxLength={1000}
                />
                <CheckboxField
                  id="contact-consent"
                  name="consent"
                  label={copy.consentLabel}
                  hint={copy.consentHint}
                  error={fieldErrors.consent}
                  checked={values.consent}
                  required
                />
                {/* Honeypot: hidden from people and assistive tech; bots that fill it are ignored. */}
                <div class="hidden" aria-hidden="true">
                  <label for="contact-website">{copy.honeypotLabel}</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabindex={-1}
                    autocomplete="off"
                  />
                </div>
                <div class="flex flex-wrap items-center gap-3">
                  <Button type="submit" variant="primary">
                    <Icon name="message-circle" size={18} />
                    {copy.submit}
                  </Button>
                  <p class="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                    <Icon name="shield-check" size={15} class="shrink-0 text-green-800" />
                    {copy.storedNote}
                  </p>
                </div>
              </form>
            </Card>

            <p
              role="note"
              class="mt-4 rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-xs leading-relaxed text-navy-800"
            >
              {copy.privacyNote}
            </p>
          </div>
        </div>
      </main>
    </SiteShell>
  );
};
