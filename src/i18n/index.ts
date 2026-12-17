import { bn } from './bn';
import { en } from './en';
import type { Dictionary, Locale } from './types';

export type { Dictionary, Locale } from './types';

const dictionaries: Record<Locale, Dictionary> = { en, bn };

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'bn';
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getLocalizedPath(locale: Locale, suffix: string): string {
  const normalized = suffix === '' || suffix === '/' ? '/' : suffix.startsWith('/') ? suffix : `/${suffix}`;
  return normalized === '/' ? `/${locale}/` : `/${locale}${normalized}`;
}

export function getLocalizedSuffix(pathname: string): string {
  const suffix = pathname.replace(/^\/(?:en|bn)(?=\/|$)/, '');
  return suffix === '' || suffix === '/' ? '/' : suffix;
}
