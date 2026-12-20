import type { Locale } from '../i18n';

const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

/** Converts ASCII digits in a string to Bengali numerals when the locale is `bn`. */
export function localizeDigits(value: string | number, locale: Locale): string {
  const text = String(value);
  if (locale === 'en') return text;
  return text.replace(/\d/g, (digit) => bengaliDigits[Number(digit)] ?? digit);
}

/** Formats an integer number of rupees, e.g. `₹400` (EN) or `₹৪০০` (BN). */
export function formatRupees(amountInr: number, locale: Locale): string {
  const rounded = Math.round(Number(amountInr) || 0);
  const grouped = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `₹${localizeDigits(grouped, locale)}`;
}

/** Formats a bucket count, e.g. `8 tokens` (EN) or `৮ টোকেন` (BN). */
export function formatTokenCount(count: number, unit: string, locale: Locale): string {
  return `${localizeDigits(count, locale)} ${unit}`;
}

/** Formats a `HH:MM` 24-hour time in clinic-local clock style, e.g. `09:30` → `9:30 am`. */
export function formatTime12(hhmm: string, locale: Locale): string {
  const [hoursPart, minutesPart] = hhmm.split(':');
  const hours = Number(hoursPart);
  const minutes = Number(minutesPart);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return hhmm;
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = String(minutes).padStart(2, '0');
  const time = `${displayHour}:${displayMinutes} ${period}`;
  return locale === 'bn' ? localizeDigits(time, locale) : time;
}

const monthNames: Record<Locale, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bn: ['জানু', 'ফেব', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুল', 'আগ', 'সেপ', 'অক্টো', 'নভে', 'ডিসে'],
};

const weekdayNames: Record<Locale, readonly string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
};

/** Formats a `YYYY-MM-DD` date for display, e.g. `Thu, 17 Dec 2026` (EN) / `বৃহঃ, ১৭ ডিসে ২০২৬` (BN). */
export function formatDateLong(isoDate: string, locale: Locale): string {
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  const weekday = weekdayNames[locale][date.getUTCDay()] ?? '';
  const month = monthNames[locale][date.getUTCMonth()] ?? '';
  const day = localizeDigits(date.getUTCDate(), locale);
  const year = localizeDigits(date.getUTCFullYear(), locale);
  return `${weekday}, ${day} ${month} ${year}`;
}

/** Formats a `YYYY-MM-DD` date compactly, e.g. `17 Dec` (EN) / `১৭ ডিসে` (BN). */
export function formatDateShort(isoDate: string, locale: Locale): string {
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  const month = monthNames[locale][date.getUTCMonth()] ?? '';
  return `${localizeDigits(date.getUTCDate(), locale)} ${month}`;
}

function parseIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Turns a full name into public queue initials. Uses the leading letter of the
 * first and last name parts only — never the full name — so public queue views
 * can never leak a patient name.
 */
export function initialsFromName(fullName: string): string {
  const parts = fullName
    .replace(/\(.*?\)/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  const first = Array.from(parts[0] ?? '')[0] ?? '?';
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1] ?? '')[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/**
 * A deliberately short display name for a doctor, stored WITHOUT any `Dr.` prefix.
 * Any stray leading "Dr." / "Dr" in a stored value is stripped so the UI can safely
 * add its own localized title once and never render "Dr. Dr.".
 */
export function stripDoctorPrefix(rawName: string): string {
  return rawName.replace(/^\s*dr\.?\s+/i, '').trim();
}

/** Builds a doctor display name with a single localized title and no duplicated prefix. */
export function doctorDisplayName(rawName: string, title: string): string {
  const clean = stripDoctorPrefix(rawName);
  return `${title} ${clean}`.trim();
}

/** Turns a doctor's name into a generic, honest text monogram avatar (no photos). */
export function monogramInitials(cleanName: string): string {
  return initialsFromName(cleanName);
}
