import type { FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { interpolate, pickLocalized } from '../i18n';
import {
  doctorDisplayName,
  formatRupees,
  localizeDigits,
  monogramInitials,
  stripDoctorPrefix,
} from '../lib/format';
import type { DoctorListRow, ServiceRow } from '../db/queries';
import { Icon, resolveIconName, type IconName } from './icons';
import { Badge } from './primitives';

/**
 * Formats each doctor's chamber days and shift windows from their weekly schedule.
 * Example (EN): `Mon–Sat · 9:00 am–12:00 pm` and `Sat · 5:00 pm–8:00 pm`.
 */
export function formatDoctorDays(
  schedule: Array<{ weekday: number; startTime: string; endTime: string }>,
  locale: Locale,
): string {
  if (schedule.length === 0) return '';
  const byShift = new Map<string, number[]>();
  for (const row of schedule) {
    const key = `${row.startTime}-${row.endTime}`;
    const days = byShift.get(key) ?? [];
    if (!days.includes(row.weekday)) days.push(row.weekday);
    byShift.set(key, days);
  }

  // One phrase per distinct time window, ordered by first weekday.
  const phrases: Array<{ order: number; text: string }> = [];
  for (const [key, days] of byShift) {
    const [startTime, endTime] = key.split('-');
    const sorted = [...days].sort((a, b) => a - b);
    phrases.push({
      order: sorted[0] ?? 0,
      text: `${joinDayLabels(sorted, locale)} ${formatWindow(startTime ?? '', endTime ?? '', locale)}`,
    });
  }
  phrases.sort((a, b) => a.order - b.order);
  return phrases.map((phrase) => phrase.text).join(' · ');
}

function formatDayNumber(weekday: number, locale: Locale): string {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const bengali = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
  return locale === 'bn' ? bengali[weekday] ?? '' : names[weekday] ?? '';
}

function joinDayLabels(sortedDays: number[], locale: Locale): string {
  const labels = sortedDays.map((day) => formatDayNumber(day, locale));
  if (labels.length === 0) return '';
  if (labels.length === 1) return labels[0] ?? '';
  const isContiguous = sortedDays.every((day, index) => index === 0 || day === (sortedDays[index - 1] ?? -10) + 1);
  if (isContiguous && labels.length > 2) {
    return `${labels[0]}–${labels[labels.length - 1]}`;
  }
  if (isContiguous) {
    return labels.join(locale === 'bn' ? ' ও ' : ' & ');
  }
  return labels.join(locale === 'bn' ? ', ' : ', ');
}

function formatWindow(start: string, end: string, locale: Locale): string {
  const to12 = (hhmm: string) => {
    const [h, m] = hhmm.split(':');
    const hours = Number(h);
    if (!Number.isFinite(hours)) return hhmm;
    const period = hours >= 12 ? 'pm' : 'am';
    const dh = hours % 12 === 0 ? 12 : hours % 12;
    return `${dh}:${m ?? '00'} ${period}`;
  };
  const text = `${to12(start)}–${to12(end)}`;
  return locale === 'bn' ? localizeDigits(text, locale) : text;
}

interface DoctorCardProps {
  doctor: DoctorListRow;
  schedule: Array<{ weekday: number; startTime: string; endTime: string }>;
  locale: Locale;
  messages: Dictionary;
}

export const DoctorCard: FC<DoctorCardProps> = ({ doctor, schedule, locale, messages }) => {
  const name = pickLocalized(doctor, 'name', locale);
  const displayName = doctorDisplayName(name, messages.common.doctorTitle);
  const specialty = pickLocalized(doctor, 'specializationName', locale);
  const cleanName = stripDoctorPrefix(name);
  const fee = formatRupees(doctor.consultationFeeInr, locale);
  const experience = interpolate(messages.card.experienceValue, {
    years: localizeDigits(doctor.experienceYears, locale),
  });
  const days = formatDoctorDays(schedule, locale);
  const icon = resolveIconName(doctor.specializationIcon);
  const monogramAlt = interpolate(messages.card.monogramAlt, { name: displayName });

  return (
    <article class="flex min-w-0 flex-col rounded-2xl border border-border bg-white p-4 shadow-card sm:p-5">
      <div class="flex items-start gap-3">
        <span
          role="img"
          aria-label={monogramAlt}
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-50 text-sm font-bold tracking-wide text-navy-800"
        >
          {monogramInitials(cleanName)}
        </span>
        <div class="min-w-0">
          <h3 class="text-base font-bold leading-snug text-navy-900">{displayName}</h3>
          <p class="mt-0.5 text-xs leading-relaxed text-ink-muted">{doctor.qualification}</p>
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone="info">
          <Icon name={icon} size={14} class="mr-1.5" />
          {specialty}
        </Badge>
        <Badge tone="success">
          <Icon name="shield-check" size={14} class="mr-1.5" />
          {experience}
        </Badge>
      </div>

      <dl class="mt-4 grid gap-2 text-sm">
        <div class="flex items-start gap-2">
          <dt class="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {messages.card.fee}
          </dt>
          <dd class="font-bold tabular-nums text-navy-900">{fee}</dd>
        </div>
        <div class="flex items-start gap-2">
          <dt class="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {messages.card.days}
          </dt>
          <dd class="leading-relaxed text-navy-900">{days || messages.common.notRecorded}</dd>
        </div>
        <div class="flex items-start gap-2">
          <dt class="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {messages.card.chamber}
          </dt>
          <dd class="leading-relaxed text-navy-900">
            {doctor.roomLabel} · {messages.card.demoTag}
          </dd>
        </div>
      </dl>

      <p class="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-ink-muted">
        {messages.home.doctorsNote}
      </p>
    </article>
  );
};

interface ServiceCardProps {
  service: ServiceRow;
  locale: Locale;
  messages: Dictionary;
  compact?: boolean;
}

export const ServiceCard: FC<ServiceCardProps> = ({ service, locale, messages, compact = false }) => {
  const title = pickLocalized(service, 'title', locale);
  const summary = pickLocalized(service, 'summary', locale);
  const icon: IconName = resolveIconName(service.iconName);

  if (compact) {
    return (
      <article class="flex min-w-0 items-start gap-3 rounded-xl border border-border bg-white p-4">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800">
          <Icon name={icon} size={20} />
        </span>
        <div class="min-w-0">
          <h3 class="text-sm font-bold leading-snug text-navy-900">{title}</h3>
          <p class="mt-1 text-xs leading-relaxed text-ink-muted">{summary}</p>
        </div>
      </article>
    );
  }

  return (
    <article class="flex min-w-0 flex-col rounded-2xl border border-border bg-white p-5 shadow-card">
      <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-800">
        <Icon name={icon} size={24} />
      </span>
      <h3 class="mt-4 text-base font-bold leading-snug text-navy-900">{title}</h3>
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">{summary}</p>
      <p class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green-800">
        <Icon name="info-circle" size={14} />
        {messages.card.sampleService}
      </p>
    </article>
  );
};

interface FaqAccordionProps {
  items: Array<{ question: string; answer: string }>;
  idPrefix: string;
  /** Optional class for the wrapper; defaults to a single-column stack. */
  openFirst?: boolean;
}

export const FaqAccordion: FC<FaqAccordionProps> = ({ items, idPrefix, openFirst = false }) => (
  <div class="grid gap-3">
    {items.map((item, index) => (
      <details
        key={`${idPrefix}-${index}`}
        id={`${idPrefix}-${index}`}
        class="group rounded-xl border border-border bg-white open:border-border-ui"
        open={openFirst && index === 0}
      >
        <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-bold text-navy-900 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700">
          <span>{item.question}</span>
          <Icon
            name="chevron-down"
            size={18}
            class="shrink-0 text-green-800 transition-transform group-open:rotate-180"
          />
        </summary>
        <p class="border-t border-border px-4 py-3 text-sm leading-relaxed text-ink-muted">
          {item.answer}
        </p>
      </details>
    ))}
  </div>
);

export const SectionHeading: FC<{
  id: string;
  eyebrow?: string;
  heading: string;
  intro?: string;
  class?: string;
}> = ({ id, eyebrow, heading, intro, class: className = '' }) => (
  <div class={`max-w-3xl ${className}`.trim()}>
    {eyebrow ? (
      <p class="text-xs font-semibold uppercase tracking-wide text-green-800">{eyebrow}</p>
    ) : null}
    <h2 id={id} class="mt-1 text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-3xl">
      {heading}
    </h2>
    {intro ? <p class="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{intro}</p> : null}
  </div>
);
