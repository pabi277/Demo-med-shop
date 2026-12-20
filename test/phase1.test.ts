import { env } from 'cloudflare:test';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import app from '../src/index';
import { getDb } from '../src/db';
import { contactInquiries, consentLogs } from '../src/db/schema';
import { getDemoCounts, resetDemoData, seedDemoData } from '../src/db/seed';
import { normalizeIndianMobile, parseContactForm } from '../src/lib/validation';
import { en } from '../src/i18n/en';
import { bn } from '../src/i18n/bn';
import {
  doctorDisplayName,
  formatDateLong,
  formatRupees,
  formatTime12,
  initialsFromName,
  localizeDigits,
  stripDoctorPrefix,
} from '../src/lib/format';

const FIXED_DATE = new Date('2026-12-17T06:00:00.000Z');

const previewBindings = { ...env, DEMO_MODE: 'true', ENVIRONMENT: 'preview' };

function req(path: string, init?: RequestInit, bindings = previewBindings) {
  return app.request(`https://example.test${path}`, init, bindings);
}

function formBody(fields: Record<string, string>): RequestInit {
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  };
}

const validFields = {
  name: 'Sample QA Visitor',
  mobile: '98765 43210',
  email: 'visitor@demo.invalid',
  message: 'This is a sample inquiry about the demo clinic.',
  consent: 'on',
  website: '',
};

const EN_PAGES = [
  { suffix: '', marker: 'Meet the sample doctors', label: 'home' },
  { suffix: '/about', marker: 'A clear clinic website', label: 'about' },
  { suffix: '/services', marker: 'Medical services under one roof', label: 'services' },
  { suffix: '/pharmacy', marker: 'A pharmacy counter is planned', label: 'pharmacy' },
  { suffix: '/faq', marker: 'Frequently asked questions', label: 'faq' },
  { suffix: '/contact', marker: 'Contact the demo clinic desk', label: 'contact' },
];

const BN_PAGES = [
  { suffix: '', marker: 'নমুনা ডাক্তারদের দেখুন', label: 'home' },
  { suffix: '/about', marker: 'পরিষ্কার ক্লিনিক ওয়েবসাইট', label: 'about' },
  { suffix: '/services', marker: 'একই ছাদের নিচে চিকিৎসা পরিষেবা', label: 'services' },
  { suffix: '/pharmacy', marker: 'ফার্মেসি কাউন্টার পরিকল্পিত', label: 'pharmacy' },
  { suffix: '/faq', marker: 'সাধারণ প্রশ্ন', label: 'faq' },
  { suffix: '/contact', marker: 'ডেমো ক্লিনিক ডেস্কে যোগাযোগ করুন', label: 'contact' },
];

describe('Phase 1 — public pages in EN and BN', () => {
  it('renders all six public pages in both locales with one h1, canonical, hreflang and no third-party embeds', async () => {
    await seedDemoData(env.DB, FIXED_DATE);

    for (const [locale, pages] of [
      ['en', EN_PAGES],
      ['bn', BN_PAGES],
    ] as const) {
      for (const page of pages) {
        const path = page.suffix ? `/${locale}${page.suffix}` : `/${locale}/`;
        const res = await req(path);
        expect(res.status, path).toBe(200);
        expect(res.headers.get('content-type')).toContain('text/html');
        const body = await res.text();

        expect(body.startsWith('<!DOCTYPE html>')).toBe(true);
        expect(body).toContain(`<html lang="${locale}"`);
        expect(body.match(/<h1\b/g)?.length, `${path} should have exactly one h1`).toBe(1);
        expect(body).toContain(page.marker);
        expect(body).toContain('rel="canonical"');
        expect(body).toContain(`hreflang="en" href="https://example.test/en${page.suffix || '/'}"`);
        expect(body).toContain(`hreflang="bn" href="https://example.test/bn${page.suffix || '/'}"`);
        expect(body).toContain('hreflang="x-default"');
        expect(body).not.toMatch(/<iframe\b/i);
        expect(body).not.toMatch(/<img\b/i);
        expect(body).not.toMatch(/wa\.me|api\.whatsapp\.com/i);
        expect(body).not.toMatch(/Dr\. Dr\./);
      }
    }
  });

  it('serves all demo clinic facts only as labeled sample data', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const about = await (await req('/en/about')).text();
    expect(about).toContain('Bhunia Medical (Demo)');
    expect(about).toContain('Sample Main Road');
    expect(about).toContain('Pending Verification');
    expect(about).toContain('Demo Address');
    expect(about).toContain('Synthetic sample data for demonstration only');
    expect(about).toContain('Live now');
    expect(about).toContain('Planned for later phases');

    const bnAbout = await (await req('/bn/about')).text();
    expect(bnAbout).toContain('নমুনা মেইন রোড');
    expect(bnAbout).toContain('ডেমো ঠিকানা');
  });

  it('redirects unprefixed public page paths to their English URL and strips stray trailing slashes', async () => {
    for (const suffix of ['/about', '/services', '/pharmacy', '/faq', '/contact']) {
      const res = await req(suffix);
      expect(res.status, suffix).toBe(302);
      expect(res.headers.get('location')).toBe(`/en${suffix}`);

      const trailing = await req(`/bn${suffix}/`);
      expect(trailing.status, `${suffix}/`).toBe(301);
      expect(trailing.headers.get('location')).toBe(`/bn${suffix}`);
    }
  });

  it('does not serve the private dashboard route families and keeps the API JSON 404', async () => {
    for (const path of ['/en/admin', '/en/doctor', '/en/reception', '/en/patient', '/queue-display']) {
      const res = await req(path);
      expect(res.status, path).toBe(404);
    }
    const api = await req('/api/does-not-exist');
    expect(api.status).toBe(404);
    expect(api.headers.get('content-type')).toContain('application/json');
  });
});

describe('Phase 1 — homepage finder and queue teaser', () => {
  it('filters sample doctors by name query on the server without JavaScript', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const body = await (await req('/en/?q=sen')).text();
    const results = body.slice(
      body.indexOf('aria-labelledby="doctors-heading"'),
      body.indexOf('aria-labelledby="highlights-heading"'),
    );
    expect(results).toContain('Dr. Arindam Sen');
    expect(results).not.toContain('Dr. Maitreyee Das');
    expect(body).toContain('1 sample doctor matches your search.');
    expect(body).toContain('aria-current="true"');
  });

  it('filters by specialty chip, matches Bengali names, and ignores unknown specialty slugs', async () => {
    await seedDemoData(env.DB, FIXED_DATE);

    const chip = await (await req('/en/?specialty=pediatrics')).text();
    const chipResults = chip.slice(
      chip.indexOf('aria-labelledby="doctors-heading"'),
      chip.indexOf('aria-labelledby="highlights-heading"'),
    );
    expect(chipResults).toContain('Dr. Maitreyee Das');
    expect(chipResults).not.toContain('Dr. Arindam Sen');
    expect(chipResults.match(/<article\b/g)?.length).toBe(1);

    const bengaliName = await (await req('/bn/?q=সৌভিক')).text();
    const bnResults = bengaliName.slice(
      bengaliName.indexOf('aria-labelledby="doctors-heading"'),
      bengaliName.indexOf('aria-labelledby="highlights-heading"'),
    );
    expect(bnResults).toContain('ডাঃ সৌভিক চ্যাটার্জি');
    expect(bnResults.match(/<article\b/g)?.length).toBe(1);

    const unknown = await (await req('/en/?specialty=not-a-real-slug')).text();
    expect(unknown).not.toContain('No sample doctors match');
    expect(unknown.match(/<article\b/g)?.length).toBeGreaterThanOrEqual(3);

    const empty = await (await req('/en/?q=zzzz-no-match')).text();
    expect(empty).toContain('No sample doctors match');
    expect(empty).toContain('Clear filters');
  });

  it('renders a privacy-masked queue teaser: token numbers and initials only', async () => {
    // Queue teaser always reads *today* (IST), so this test reseeds anchored to today instead of FIXED_DATE.
    await resetDemoData(env.DB);
    // Initials come from the stored sample patient name, so both locales mask the same two letters.
    for (const [path, initials, privacyLabel] of [
      ['/en/', 'KD', 'Privacy:'],
      ['/bn/', 'KD', 'গোপনীয়তা:'],
    ] as const) {
      const body = await (await req(path)).text();
      expect(body).toContain(`class="font-semibold text-navy-900">“${initials}”`);
      for (const fullName of [
        'Bimala Kar',
        'Susmita Bose',
        'Koushik Dutta',
        'Pradip Bose',
        'Ritumoni Pal',
      ]) {
        expect(body, `${path} leaks ${fullName}`).not.toContain(fullName);
      }
      expect(body).not.toContain('+9100000000');
      expect(body).toContain(privacyLabel);
    }
  });

  it('renders an honest Pharmacy Coming Soon preview with no purchase inputs', async () => {
    const body = await (await req('/en/pharmacy')).text();
    expect(body).toContain('PHARMACY · COMING SOON');
    expect(body).toContain('What this page does not do');
    const main = body.slice(body.indexOf('<main'), body.indexOf('</main>'));
    expect(main).not.toMatch(/<form\b/i);
    expect(main).not.toMatch(/<input\b|<textarea\b|<select\b/i);
    // No purchase affordances inside the page body: no buttons at all, and the page says there is no cart or checkout.
    expect(main).not.toMatch(/<button\b/i);
    expect(main).not.toMatch(/buy now|add to cart|checkout(?!,)/i);
    expect(main).toContain('There is no cart, no checkout');
  });

  it('renders the FAQ accordion using native details/summary with the full item list', async () => {
    const body = await (await req('/en/faq')).text();
    const accordion = body.slice(body.indexOf('aria-labelledby="faq-list-heading"'));
    const detailsCount = accordion.match(/<details\b/g)?.length ?? 0;
    expect(detailsCount).toBe(en.faq.items.length);
    expect(accordion).toMatch(/<details[^>]*\bopen\b/);
    expect(accordion.match(/<summary\b/g)?.length).toBe(en.faq.items.length);
    expect(body).toContain(en.faq.items[0]!.question);

    const bnBody = await (await req('/bn/faq')).text();
    const bnAccordion = bnBody.slice(bnBody.indexOf('aria-labelledby="faq-list-heading"'));
    expect(bnAccordion.match(/<details\b/g)?.length).toBe(bn.faq.items.length);
    expect(bnBody).toContain(bn.faq.items[0]!.question);
  });
});

describe('Phase 1 — contact form and click-to-load map facade', () => {
  it('renders the contact form with an unticked consent box, honeypot, and no map request before click', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    for (const locale of ['en', 'bn'] as const) {
      const body = await (await req(`/${locale}/contact`)).text();
      expect(body).toContain(`action="/${locale}/contact"`);
      expect(body).toContain('method="post"');
      const consentInput = body.match(/<input\b[^>]*id="contact-consent"[^>]*>/)?.[0] ?? '';
      expect(consentInput).toContain('type="checkbox"');
      expect(consentInput).not.toMatch(/\bchecked\b/);
      expect(body).toContain('name="website"');
      expect(body).toContain('tabindex="-1"');
      expect(body).toContain('data-map-facade');
      expect(body).toMatch(
        /data-map-url="https:\/\/www\.google\.com\/maps\/embed\?[^"]+"/,
      );
      expect(body).toContain('src="/assets/site.js"');
      expect(body).not.toMatch(/<iframe\b/i);
    }
  });

  it('rejects invalid submissions with inline errors and stores nothing', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const db = getDb(env.DB);
    const before = await db.select().from(contactInquiries);

    const noConsent = await req('/en/contact', formBody({ ...validFields, consent: '' }));
    expect(noConsent.status).toBe(422);
    const noConsentBody = await noConsent.text();
    expect(noConsentBody).toContain('Please tick the consent box');
    expect(noConsentBody).toContain('Sample QA Visitor');

    const badMobile = await req(
      '/en/contact',
      formBody({ ...validFields, mobile: '12345' }),
    );
    expect(badMobile.status).toBe(422);
    expect(await badMobile.text()).toContain('Enter a 10-digit mobile number');

    const badEmail = await req(
      '/bn/contact',
      formBody({ ...validFields, email: 'not-an-email' }),
    );
    expect(badEmail.status).toBe(422);
    const badEmailBody = await badEmail.text();
    expect(badEmailBody).toContain('সঠিক ইমেইল ঠিকানা দিন');

    const after = await db.select().from(contactInquiries);
    expect(after.length).toBe(before.length);
  });

  it('silently discards honeypot submissions without storing anything', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const before = await getDemoCounts(env.DB);

    const res = await req(
      '/en/contact',
      formBody({ ...validFields, website: 'https://spam.example' }),
    );
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/en/contact?sent=1');

    const after = await getDemoCounts(env.DB);
    expect(after).toEqual(before);
    const rows = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM contact_inquiries WHERE name = 'Sample QA Visitor'",
    ).first<{ n: number }>();
    expect(Number(rows?.n)).toBe(0);
  });

  it('persists a valid inquiry and a contact consent row, normalizes the mobile, and shows the reference', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const db = getDb(env.DB);
    const beforeInquiries = await db.select().from(contactInquiries);
    const beforeConsents = await db
      .select()
      .from(consentLogs)
      .where(eq(consentLogs.formType, 'contact'));

    const res = await req('/bn/contact', formBody(validFields));
    expect(res.status).toBe(303);
    const location = res.headers.get('location') ?? '';
    const match = location.match(/^\/bn\/contact\?sent=(\d+)#contact-form$/);
    expect(match).toBeTruthy();
    const newId = Number(match![1]);

    const afterInquiries = await db.select().from(contactInquiries);
    expect(afterInquiries.length).toBe(beforeInquiries.length + 1);
    const stored = afterInquiries.find((row) => row.id === newId);
    expect(stored).toMatchObject({
      name: 'Sample QA Visitor',
      mobile: '+919876543210',
      email: 'visitor@demo.invalid',
      message: 'This is a sample inquiry about the demo clinic.',
      status: 'new',
    });

    const afterConsents = await db
      .select()
      .from(consentLogs)
      .where(eq(consentLogs.formType, 'contact'));
    expect(afterConsents.length).toBe(beforeConsents.length + 1);
    const consent = afterConsents.find((row) => row.subjectMobile === '+919876543210');
    expect(consent).toMatchObject({
      formType: 'contact',
      locale: 'bn',
      granted: true,
      noticeVersion: 'phase1-v1',
    });

    const served = await req(location);
    expect(served.status).toBe(200);
    const servedBody = await served.text();
    expect(servedBody).toContain(`#${newId}`);
    expect(servedBody).toContain(bn.contact.successTitle);
    // After success the form must still be rendered unticked.
    const consentInput = servedBody.match(/<input\b[^>]*id="contact-consent"[^>]*>/)?.[0] ?? '';
    expect(consentInput).not.toMatch(/\bchecked\b/);
  });

  it('accepts optional empty email and stores NULL', async () => {
    await seedDemoData(env.DB, FIXED_DATE);
    const res = await req('/en/contact', formBody({ ...validFields, email: '', mobile: '+91 98765-43210' }));
    expect(res.status).toBe(303);
    const location = res.headers.get('location') ?? '';
    const id = Number(location.match(/sent=(\d+)/)?.[1]);
    const row = await env.DB.prepare('SELECT email, mobile FROM contact_inquiries WHERE id = ?')
      .bind(id)
      .first<{ email: string | null; mobile: string }>();
    expect(row).toEqual({ email: null, mobile: '+919876543210' });
  });

  it('validates with Zod and maps issues without throwing on malformed input', () => {
    const form = new FormData();
    form.set('name', 'A');
    form.set('mobile', '123');
    form.set('email', 'bad');
    form.set('message', 'short');
    form.set('consent', '');
    const parsed = parseContactForm(form, en.contact.errors);
    expect(parsed.success).toBe(false);
    expect(parsed.honeypot).toBe(false);
    expect(Object.keys(parsed.errors).sort()).toEqual(
      ['consent', 'email', 'message', 'mobile', 'name'].sort(),
    );
    expect(parsed.errors.mobile).toBe(en.contact.errors.mobile);

    expect(normalizeIndianMobile('9876543210')).toBe('9876543210');
    expect(normalizeIndianMobile('+91 98765 43210')).toBe('9876543210');
    expect(normalizeIndianMobile('098765 43210')).toBe('9876543210');
    expect(normalizeIndianMobile('1234567890')).toBeNull();
    expect(normalizeIndianMobile('98765')).toBeNull();
  });
});

describe('Phase 1 — formatting helpers', () => {
  it('never renders a duplicated "Dr. Dr." title and strips stray prefixes', () => {
    expect(doctorDisplayName('Arindam Sen', 'Dr.')).toBe('Dr. Arindam Sen');
    expect(doctorDisplayName('Dr. Arindam Sen', 'Dr.')).toBe('Dr. Arindam Sen');
    expect(doctorDisplayName('Dr Arindam Sen', 'Dr.')).toBe('Dr. Arindam Sen');
    expect(stripDoctorPrefix('Dr. Ananya Ghosh')).toBe('Ananya Ghosh');
    expect(doctorDisplayName('সৌভিক চ্যাটার্জি', 'ডাঃ')).toBe('ডাঃ সৌভিক চ্যাটার্জি');
  });

  it('masks names to initials only', () => {
    expect(initialsFromName('Koushik Dutta')).toBe('KD');
    expect(initialsFromName('Bimala Kar')).toBe('BK');
    expect(initialsFromName('Tanmoy Kar (Demo Patient)')).toBe('TK');
    expect(initialsFromName('Arindam Sen')).toBe('AS');
    expect(initialsFromName('')).toBe('?');
    expect(initialsFromName('সৌভিক চ্যাটার্জি')).toBe('সচ');
  });

  it('formats rupees, dates, times and digits per locale', () => {
    expect(formatRupees(400, 'en')).toBe('₹400');
    expect(formatRupees(400, 'bn')).toBe('₹৪০০');
    expect(localizeDigits(2026, 'bn')).toBe('২০২৬');
    expect(localizeDigits(2026, 'en')).toBe('2026');
    expect(formatTime12('09:30', 'en')).toBe('9:30 am');
    expect(formatTime12('17:00', 'en')).toBe('5:00 pm');
    expect(formatTime12('17:00', 'bn')).toBe('৫:০০ pm');
    expect(formatDateLong('2026-12-17', 'en')).toBe('Thu, 17 Dec 2026');
    expect(formatDateLong('2026-12-17', 'bn')).toContain('২০২৬');
  });

  it('keeps the EN and BN dictionaries structurally in parity with the same FAQ count', () => {
    const flatten = (value: unknown, prefix = ''): string[] => {
      if (Array.isArray(value)) return [`${prefix}[]`];
      if (value && typeof value === 'object') {
        return Object.entries(value)
          .flatMap(([key, nested]) => flatten(nested, prefix ? `${prefix}.${key}` : key))
          .sort();
      }
      return [prefix];
    };
    expect(flatten(bn)).toEqual(flatten(en));
    expect(bn.faq.items.length).toBe(en.faq.items.length);
    expect(bn.home.highlights.length).toBe(en.home.highlights.length);
    expect(bn.home.steps.length).toBe(en.home.steps.length);
    expect(bn.about.pillars.length).toBe(en.about.pillars.length);
    expect(bn.about.liveItems.length).toBe(en.about.liveItems.length);
    expect(bn.about.plannedItems.length).toBe(en.about.plannedItems.length);
    expect(bn.pharmacy.plannedItems.length).toBe(en.pharmacy.plannedItems.length);
  });
});
