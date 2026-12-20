import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath, interpolate, pickLocalized } from '../i18n';
import type {
  DoctorListRow,
  QueueDoctorRow,
  SpecializationRow,
} from '../db/queries';
import {
  doctorDisplayName,
  formatDateLong,
  formatTokenCount,
  localizeDigits,
} from '../lib/format';
import { DoctorCard, FaqAccordion, SectionHeading } from '../components/cards';
import { Icon, resolveIconName, type IconName } from '../components/icons';
import { Badge, Button, Card, EmptyState, ErrorState } from '../components/primitives';
import { SiteShell } from '../components/site-shell';

export interface HomePageProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  isDemo: boolean;
  isPreview: boolean;
  searchQuery: string;
  selectedSpecialty: string;
  specializations: SpecializationRow[];
  doctors: DoctorListRow[];
  schedulesByDoctor: Map<number, Array<{ weekday: number; startTime: string; endTime: string }>>;
  queue: QueueDoctorRow[];
  todayIso: string;
  dataError?: boolean;
  serviceCount: number;
  totalDoctorCount: number;
}

/** Builds a `?query` string for the home finder that preserves the active specialty filter. */
export function buildHomeQuery(params: { q?: string; specialty?: string }): string {
  const search = new URLSearchParams();
  const q = params.q?.trim() ?? '';
  const specialty = params.specialty?.trim() ?? '';
  if (q) search.set('q', q);
  if (specialty) search.set('specialty', specialty);
  const serialized = search.toString();
  return serialized ? `?${serialized}` : '';
}

export const HomePage: FC<HomePageProps> = ({
  locale,
  messages,
  origin,
  isDemo,
  isPreview,
  searchQuery,
  selectedSpecialty,
  specializations,
  doctors,
  schedulesByDoctor,
  queue,
  todayIso,
  dataError = false,
  serviceCount,
  totalDoctorCount,
}) => {
  const copy = messages.home;
  const isFiltering = searchQuery.trim().length > 0 || selectedSpecialty.trim().length > 0;
  const featuredDoctors = isFiltering ? doctors : doctors.slice(0, 3);
  const title = isDemo ? copy.titleDemo : copy.titleStandard;
  const formattedDate = formatDateLong(todayIso, locale);
  const summaryTemplate =
    doctors.length === 1 ? copy.resultsSummaryOne : copy.resultsSummary;
  const shownText = interpolate(copy.featuredSummary, {
    total: localizeDigits(doctors.length, locale),
    shown: localizeDigits(featuredDoctors.length, locale),
  });

  const stats: Array<{ label: string; value: string; icon: IconName }> = [
    {
      label: copy.statDoctors,
      // The stat tile counts the whole sample directory, not just the filtered subset.
      value: localizeDigits(Math.max(totalDoctorCount, doctors.length), locale),
      icon: 'stethoscope',
    },
    {
      label: copy.statSpecialties,
      value: localizeDigits(specializations.length, locale),
      icon: 'heartbeat',
    },
    {
      label: copy.statServices,
      value: localizeDigits(serviceCount, locale),
      icon: 'medical-cross',
    },
    {
      label: copy.statLanguages,
      value: copy.statLanguagesValue,
      icon: 'language',
    },
  ];

  return (
    <SiteShell
      locale={locale}
      messages={messages}
      origin={origin}
      suffix="/"
      activeSuffix="/"
      isDemo={isDemo}
      isPreview={isPreview}
      title={title}
      description={copy.description}
    >
      <main id="main-content" class="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-7 sm:px-6 sm:py-10">
        <section
          aria-labelledby="page-heading"
          class="overflow-hidden rounded-3xl bg-navy-900 p-6 text-white shadow-card sm:p-10"
        >
          <div class="max-w-3xl">
            <p class="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1.5 text-xs font-bold tracking-wide text-green-100">
              <Icon name="heart-rate-monitor" size={17} />
              {copy.eyebrow}
            </p>
            <h1
              id="page-heading"
              class="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
            >
              {copy.heading}
            </h1>
            <p class="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {copy.body}
            </p>
            <div class="mt-6 flex flex-wrap gap-3">
              <Button href="#find-doctor" variant="accent">
                <Icon name="search" size={18} />
                {copy.ctaFind}
              </Button>
              <Button href={getLocalizedPath(locale, '/services')} variant="secondary">
                {copy.ctaServices}
                <Icon name="arrow-right" size={17} />
              </Button>
            </div>
            <p class="mt-5 inline-flex items-start gap-2 rounded-xl bg-navy-800/70 px-3 py-2 text-xs leading-relaxed text-green-100">
              <Icon name="info-circle" size={16} class="mt-0.5 shrink-0" />
              {copy.honestNote}
            </p>
          </div>
        </section>

        <section aria-labelledby="stats-heading" class="min-w-0">
          <h2 id="stats-heading" class="sr-only">
            {copy.statsLabel}
          </h2>
          <dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} class="min-w-0 rounded-2xl border border-border bg-white p-4 shadow-card">
                <dt class="flex items-center gap-2 text-xs font-semibold text-ink-muted">
                  <Icon name={stat.icon} size={16} class="shrink-0 text-green-800" />
                  <span class="min-w-0">{stat.label}</span>
                </dt>
                <dd class="mt-2 text-xl font-bold leading-snug tabular-nums text-navy-900 sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {dataError ? (
          <div role="status">
            <ErrorState title={messages.common.loadFailedHeading} body={messages.common.loadFailedBody} />
          </div>
        ) : null}

        <section id="find-doctor" aria-labelledby="finder-heading" class="scroll-mt-4 space-y-5">
          <SectionHeading
            id="finder-heading"
            eyebrow={copy.finderEyebrow}
            heading={copy.finderHeading}
            intro={copy.finderIntro}
          />

          <form
            method="get"
            action={getLocalizedPath(locale, '/')}
            role="search"
            aria-label={copy.finderHeading}
            class="rounded-2xl border border-border bg-white p-4 shadow-card sm:p-5"
          >
            {selectedSpecialty ? (
              <input type="hidden" name="specialty" value={selectedSpecialty} />
            ) : null}
            <label for="home-search" class="block text-sm font-semibold text-navy-900">
              {copy.searchLabel}
            </label>
            <div class="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="home-search"
                name="q"
                type="search"
                value={searchQuery}
                placeholder={copy.searchPlaceholder}
                maxlength={60}
                autocomplete="off"
                class="min-h-11 w-full flex-1 rounded-lg border border-border-ui bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              />
              <Button type="submit" variant="primary" class="sm:shrink-0">
                <Icon name="search" size={18} />
                {copy.searchButton}
              </Button>
            </div>
          </form>

          <div>
            <h3 class="text-sm font-semibold text-navy-900">{copy.chipsLabel}</h3>
            <ul class="mt-2 flex list-none flex-wrap gap-2 p-0" aria-label={copy.chipsLabel}>
              <li>
                <a
                  href={`${getLocalizedPath(locale, '/')}${buildHomeQuery({ q: searchQuery })}#find-doctor`}
                  aria-current={selectedSpecialty === '' ? 'true' : undefined}
                  class={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${
                    selectedSpecialty === ''
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-border-ui bg-white text-navy-900 hover:bg-navy-50'
                  }`}
                >
                  <Icon name="heartbeat" size={15} />
                  {copy.chipAll}
                </a>
              </li>
              {specializations.map((specialization) => {
                const isSelected = selectedSpecialty === specialization.slug;
                const icon = resolveIconName(specialization.iconName);
                return (
                  <li key={specialization.slug}>
                    <a
                      href={`${getLocalizedPath(locale, '/')}${buildHomeQuery({
                        q: searchQuery,
                        specialty: specialization.slug,
                      })}#find-doctor`}
                      aria-current={isSelected ? 'true' : undefined}
                      class={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${
                        isSelected
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-border-ui bg-white text-navy-900 hover:bg-navy-50'
                      }`}
                    >
                      <Icon name={icon} size={15} />
                      {pickLocalized(specialization, 'name', locale)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div class="flex flex-wrap items-end justify-between gap-2">
              <h3 id="doctors-heading" class="text-lg font-bold text-navy-900">
                {isFiltering ? copy.resultsHeading : copy.featuredHeading}
              </h3>
              {isFiltering ? (
                <a
                  href={`${getLocalizedPath(locale, '/')}#find-doctor`}
                  class="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-green-800 underline underline-offset-4 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                >
                  <Icon name="x" size={15} />
                  {messages.common.clearFilters}
                </a>
              ) : null}
            </div>
            <div aria-live="polite" class="mt-1 text-sm text-ink-muted">
              {isFiltering
                ? interpolate(summaryTemplate, { count: localizeDigits(doctors.length, locale) })
                : shownText}
            </div>

            {featuredDoctors.length > 0 ? (
              <ul
                aria-labelledby="doctors-heading"
                class="mt-4 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:grid-cols-3"
              >
                {featuredDoctors.map((doctor) => (
                  <li key={doctor.id} class="min-w-0">
                    <DoctorCard
                      doctor={doctor}
                      schedule={schedulesByDoctor.get(doctor.id) ?? []}
                      locale={locale}
                      messages={messages}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div class="mt-4">
                <EmptyState title={copy.noResultsHeading} body={copy.noResultsBody} />
                <div class="mt-3 flex justify-center">
                  <Button href={`${getLocalizedPath(locale, '/')}#find-doctor`} variant="secondary">
                    <Icon name="x" size={16} />
                    {messages.common.clearFilters}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="highlights-heading" class="min-w-0 space-y-4">
          <SectionHeading id="highlights-heading" heading={copy.highlightsHeading} />
          <ul class="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
            {copy.highlights.map((highlight, index) => (
              <li key={`highlight-${index}`} class="min-w-0">
                <Card>
                  <div class="flex items-start gap-3">
                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800">
                      <Icon name={highlightIcons[index % highlightIcons.length] ?? 'info-circle'} size={20} />
                    </span>
                    <div class="min-w-0">
                      <h3 class="text-base font-bold leading-snug text-navy-900">
                        {highlight.title}
                      </h3>
                      <p class="mt-1 text-sm leading-relaxed text-ink-muted">{highlight.body}</p>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="steps-heading" class="min-w-0 space-y-4">
          <SectionHeading
            id="steps-heading"
            heading={copy.stepsHeading}
            intro={copy.stepsNote}
          />
          <ol class="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            {copy.steps.map((step, index) => (
              <li key={`step-${index}`} class="min-w-0">
                <Card>
                  <div class="flex items-center gap-3">
                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold tabular-nums text-white">
                      {localizeDigits(index + 1, locale)}
                    </span>
                    <h3 class="text-base font-bold leading-snug text-navy-900">{step.title}</h3>
                  </div>
                  <p class="mt-3 text-sm leading-relaxed text-ink-muted">{step.body}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="queue-heading" class="min-w-0 space-y-4">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading id="queue-heading" heading={messages.queue.heading} intro={messages.queue.intro} />
          </div>
          <p class="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
            <Icon name="calendar-event" size={15} />
            {messages.queue.dateLabel}: <span class="tabular-nums">{formattedDate}</span>
          </p>

          {queue.length === 0 ? (
            <EmptyState title={messages.queue.emptyHeading} body={messages.queue.emptyBody} />
          ) : (
            <ul class="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
              {queue.map((entry) => {
                const doctorName = pickLocalized(entry, 'doctorName', locale);
                const specialty = pickLocalized(entry, 'specializationName', locale);
                return (
                  <li key={entry.doctorId} class="min-w-0">
                    <Card>
                      <div class="flex flex-wrap items-start justify-between gap-3">
                        <div class="min-w-0">
                          <h3 class="text-base font-bold leading-snug text-navy-900">
                            {doctorDisplayName(doctorName, messages.common.doctorTitle)}
                          </h3>
                          <p class="mt-0.5 text-xs text-ink-muted">
                            {specialty} · {messages.card.roomLabel} {entry.roomLabel}
                          </p>
                        </div>
                        <Badge tone={entry.currentToken ? 'success' : 'info'}>
                          {entry.currentToken
                            ? `${messages.queue.nowServing} ${messages.queue.tokenLabel} ${localizeDigits(entry.currentToken, locale)}`
                            : messages.queue.notStarted}
                        </Badge>
                      </div>

                      <dl class="mt-4 grid grid-cols-2 gap-3">
                        <div class="rounded-xl border border-border bg-surface p-3">
                          <dt class="text-xs font-medium text-ink-muted">{messages.queue.nextUp}</dt>
                          <dd class="mt-1 text-lg font-bold tabular-nums text-navy-900">
                            {entry.nextToken !== null
                              ? `${messages.queue.tokenLabel} ${localizeDigits(entry.nextToken, locale)}`
                              : messages.queue.noNext}
                          </dd>
                          {entry.nextInitials ? (
                            <dd class="mt-0.5 text-xs text-ink-muted">
                              {messages.queue.initialsLabel}:{' '}
                              <span class="font-semibold text-navy-900">“{entry.nextInitials}”</span>
                            </dd>
                          ) : null}
                        </div>
                        <div class="rounded-xl border border-border bg-surface p-3">
                          <dt class="text-xs font-medium text-ink-muted">{messages.queue.stillWaiting}</dt>
                          <dd class="mt-1 text-lg font-bold tabular-nums text-navy-900">
                            {formatTokenCount(entry.waitingCount, messages.queue.patientsUnit, locale)}
                          </dd>
                        </div>
                      </dl>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
          <p role="note" class="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-xs leading-relaxed text-navy-800">
            {messages.queue.privacyNote}
          </p>
        </section>

        <section aria-labelledby="faq-preview-heading" class="min-w-0 space-y-4">
          <SectionHeading id="faq-preview-heading" heading={copy.faqHeading} intro={copy.faqIntro} />
          <FaqAccordion items={messages.faq.items.slice(0, 4)} idPrefix="home-faq" />
          <div>
            <Button href={getLocalizedPath(locale, '/faq')} variant="secondary">
              {messages.common.seeAllQuestions}
              <Icon name="arrow-right" size={17} />
            </Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
};

const highlightIcons: readonly IconName[] = ['language', 'stethoscope', 'shield-check', 'info-circle'];
