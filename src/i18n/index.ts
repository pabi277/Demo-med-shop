import { bn } from './bn';
import { en } from './en';
import type { Dictionary, Locale } from './types';

export type { Dictionary, FaqItem, Locale, TextCard } from './types';

const dictionaries: Record<Locale, Dictionary> = { en, bn };

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'bn';
}

export function getDictionary<T extends Locale>(locale: T): Dictionary {
  return dictionaries[locale];
}

/** Picks the localized field for the active locale and falls back to the other language if empty. */
export function pickLocalized<T extends object>(row: T, field: string, locale: Locale): string {
  const suffix = locale === 'bn' ? 'Bn' : 'En';
  const record = row as Record<string, unknown>;
  const value = String(record[`${field}${suffix}`] ?? '').trim();
  if (value) return value;
  const fallbackSuffix = locale === 'bn' ? 'En' : 'Bn';
  return String(record[`${field}${fallbackSuffix}`] ?? '').trim();
}

/** Replaces `{token}` placeholders with values. */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function getLocalizedPath(locale: Locale, suffix: string): string {
  const normalized = suffix === '' || suffix === '/' ? '/' : suffix.startsWith('/') ? suffix : `/${suffix}`;
  return normalized === '/' ? `/${locale}/` : `/${locale}${normalized}`;
}

export function getLocalizedSuffix(pathname: string): string {
  const suffix = pathname.replace(/^\/(?:en|bn)(?=\/|$)/, '');
  return suffix === '' || suffix === '/' ? '/' : suffix;
}
