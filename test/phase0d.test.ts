import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { bn } from '../src/i18n/bn';
import { en } from '../src/i18n/en';
import { getLocalizedPath, getLocalizedSuffix, isLocale } from '../src/i18n';
import app from '../src/index';

function req(path: string, bindings = env) {
  return app.request(`https://example.test${path}`, undefined, bindings);
}

describe('Phase 0-D — bilingual routing and design shell', () => {
  it('keeps the English and Bengali dictionaries structurally in parity', () => {
    const flattenKeys = (value: unknown, prefix = ''): string[] => {
      if (Array.isArray(value)) return [`${prefix}[]`];
      if (value && typeof value === 'object') {
        return Object.entries(value)
          .flatMap(([key, nested]) => flattenKeys(nested, prefix ? `${prefix}.${key}` : key))
          .sort();
      }
      return [prefix];
    };

    expect(flattenKeys(bn)).toEqual(flattenKeys(en));
  });

  it('builds locale paths and rejects unsupported locale segments', () => {
    expect(getLocalizedPath('en', '/')).toBe('/en/');
    expect(getLocalizedPath('bn', '/demo-tokens')).toBe('/bn/demo-tokens');
    expect(getLocalizedSuffix('/bn/demo-tokens')).toBe('/demo-tokens');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('bn')).toBe(true);
    expect(isLocale('hi')).toBe(false);
  });

  it('renders the preview-only specimen in both languages with canonical, hreflang and noindex metadata', async () => {
    const previewEnv = { ...env, DEMO_MODE: 'true', ENVIRONMENT: 'preview' };

    for (const [path, locale, alternate, heading] of [
      [
        '/en/demo-tokens',
        'en',
        'https://example.test/bn/demo-tokens',
        'One calm, consistent interface.',
      ],
      [
        '/bn/demo-tokens',
        'bn',
        'https://example.test/en/demo-tokens',
        'একটি শান্ত ও সামঞ্জস্যপূর্ণ ইন্টারফেস।',
      ],
    ] as const) {
      const response = await req(path, previewEnv);
      expect(response.status).toBe(200);
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      const body = await response.text();
      expect(body).toContain(`<html lang="${locale}"`);
      expect(body).toContain('name="robots" content="noindex, nofollow"');
      expect(body).toContain('rel="canonical"');
      expect(body).toContain(`hreflang="${locale === 'en' ? 'bn' : 'en'}" href="${alternate}"`);
      expect(body).toContain(heading);
      expect(body).toContain('popovertarget="safe-whatsapp-demo-panel"');
      expect(body).not.toMatch(/href="https?:\/\/(?:wa\.me|api\.whatsapp\.com)/i);
    }
  });

  it('redirects the unprefixed preview specimen and hides it outside demo previews', async () => {
    const previewEnv = { ...env, DEMO_MODE: 'true', ENVIRONMENT: 'preview' };
    const alias = await req('/demo-tokens', previewEnv);
    expect(alias.status).toBe(302);
    expect(alias.headers.get('location')).toBe('/en/demo-tokens');
    expect(alias.headers.get('x-robots-tag')).toBe('noindex, nofollow');

    const production = await req('/en/demo-tokens', {
      ...previewEnv,
      ENVIRONMENT: 'production',
    });
    expect(production.status).toBe(404);

    const demoDisabled = await req('/bn/demo-tokens', {
      ...previewEnv,
      DEMO_MODE: 'false',
    });
    expect(demoDisabled.status).toBe(404);
  });
});
