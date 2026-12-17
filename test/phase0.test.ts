import { env } from 'cloudflare:test';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { getDb, getErrorChainMessage, isUniqueConstraintError } from '../src/db';
import { appointments, doctors, users } from '../src/db/schema';
import {
  LOCKED_PASSWORD_SENTINEL,
  resetDemoData,
  seedDemoData,
} from '../src/db/seed';
import app from '../src/index';

const EXPECTED_TABLES = [
  'appointments',
  'audit_logs',
  'consent_logs',
  'contact_inquiries',
  'daily_token_counters',
  'doctor_schedule_overrides',
  'doctor_weekly_schedules',
  'doctors',
  'family_members',
  'notifications',
  'payments',
  'services',
  'sessions',
  'site_settings',
  'specializations',
  'users',
];

function req(path: string, init?: RequestInit, bindings = env) {
  return app.request(`https://example.test${path}`, init, bindings);
}

describe('Phase 0 — D1 schema & migrations', () => {
  it('creates all 16 expected application tables', async () => {
    const result = await env.DB.prepare(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'd1_%' AND name NOT LIKE '_cf_%' ORDER BY name`,
    ).all<{ name: string }>();

    expect(result.results.map((r) => r.name)).toEqual(EXPECTED_TABLES);
  });

  it('seeds strictly synthetic demo data and is idempotent across repeated runs', async () => {
    const fixedDate = new Date('2026-12-17T06:00:00.000Z');
    const first = await seedDemoData(env.DB, fixedDate);
    expect(first.seeded).toBe(true);
    expect(first.counts.users).toBe(10);
    expect(first.counts.specializations).toBe(6);
    expect(first.counts.doctors).toBe(6);
    expect(first.counts.services).toBe(8);
    expect(first.counts.appointments).toBe(8);

    const second = await seedDemoData(env.DB, fixedDate);
    expect(second.seeded).toBe(false);
    expect(second.reason).toBe('already_seeded');
    expect(second.counts).toEqual(first.counts);

    // Honesty & safety invariants (Law 14 + no "Dr. Dr.")
    const db = getDb(env.DB);
    const allUsers = await db.select().from(users);
    for (const u of allUsers) {
      expect(u.email?.endsWith('@demo.invalid')).toBe(true);
      expect(u.mobile.startsWith('+9100000000')).toBe(true);
      expect(u.passwordHash).toBe(LOCKED_PASSWORD_SENTINEL);
    }

    const allDoctors = await db.select().from(doctors);
    for (const d of allDoctors) {
      expect(d.nameEn).not.toMatch(/^dr\.?\s/i);
    }
  });

  it('enforces the partial unique active-slot index and releases slots after cancel/reject', async () => {
    const fixedDate = new Date('2026-12-17T06:00:00.000Z');
    await seedDemoData(env.DB, fixedDate);
    const db = getDb(env.DB);

    // Insert a brand-new active slot on 2026-12-25 11:00
    await db.insert(appointments).values({
      bookingCode: 'BM-20261225-0001',
      doctorId: 1,
      patientName: 'First Patient',
      age: 30,
      gender: 'male',
      mobile: '+910000000091',
      appointmentDate: '2026-12-25',
      slotTime: '11:00',
      tokenNumber: 1,
      status: 'confirmed',
      feeSnapshotInr: 400,
    });

    // Duplicate active booking for the exact same doctor/date/slot MUST fail
    let dupSlotErr: unknown;
    try {
      await db.insert(appointments).values({
        bookingCode: 'BM-20261225-0002',
        doctorId: 1,
        patientName: 'Second Patient',
        age: 28,
        gender: 'female',
        mobile: '+910000000092',
        appointmentDate: '2026-12-25',
        slotTime: '11:00',
        tokenNumber: 2,
        status: 'pending',
        feeSnapshotInr: 400,
      });
    } catch (err) {
      dupSlotErr = err;
    }
    expect(isUniqueConstraintError(dupSlotErr)).toBe(true);
    expect(getErrorChainMessage(dupSlotErr)).toContain(
      'appointments.doctor_id, appointments.appointment_date, appointments.slot_time',
    );

    // Cancel the first booking -> same slot becomes bookable again with a new token
    await db
      .update(appointments)
      .set({ status: 'cancelled', cancelReason: 'Test cancel' })
      .where(eq(appointments.bookingCode, 'BM-20261225-0001'));

    await db.insert(appointments).values({
      bookingCode: 'BM-20261225-0003',
      doctorId: 1,
      patientName: 'Rebooked Patient',
      age: 35,
      gender: 'female',
      mobile: '+910000000093',
      appointmentDate: '2026-12-25',
      slotTime: '11:00',
      tokenNumber: 2,
      status: 'confirmed',
      feeSnapshotInr: 400,
    });

    // Reject the rebooked slot -> also releases the slot for a third patient
    await db
      .update(appointments)
      .set({ status: 'rejected', cancelReason: 'Test reject' })
      .where(eq(appointments.bookingCode, 'BM-20261225-0003'));

    await db.insert(appointments).values({
      bookingCode: 'BM-20261225-0005',
      doctorId: 1,
      patientName: 'Third Patient',
      age: 41,
      gender: 'male',
      mobile: '+910000000095',
      appointmentDate: '2026-12-25',
      slotTime: '11:00',
      tokenNumber: 3,
      status: 'confirmed',
      feeSnapshotInr: 400,
    });

    // Duplicate token number on the same doctor + date MUST fail
    let dupTokenErr: unknown;
    try {
      await db.insert(appointments).values({
        bookingCode: 'BM-20261225-0004',
        doctorId: 1,
        patientName: 'Duplicate Token',
        age: 40,
        gender: 'male',
        mobile: '+910000000094',
        appointmentDate: '2026-12-25',
        slotTime: '11:15',
        tokenNumber: 3,
        status: 'confirmed',
        feeSnapshotInr: 400,
      });
    } catch (err) {
      dupTokenErr = err;
    }
    expect(isUniqueConstraintError(dupTokenErr)).toBe(true);
    expect(getErrorChainMessage(dupTokenErr)).toContain(
      'appointments.doctor_id, appointments.appointment_date, appointments.token_number',
    );
  });

  it('resets and cleanly re-seeds all tables via resetDemoData', async () => {
    const fixedDate = new Date('2026-12-17T06:00:00.000Z');
    await seedDemoData(env.DB, fixedDate);
    const db = getDb(env.DB);
    await db.insert(appointments).values({
      bookingCode: 'BM-20261226-0099',
      doctorId: 1,
      patientName: 'Temp Row',
      age: 22,
      gender: 'other',
      mobile: '+910000000099',
      appointmentDate: '2026-12-26',
      slotTime: '11:30',
      tokenNumber: 1,
      status: 'confirmed',
      feeSnapshotInr: 400,
    });

    const reset = await resetDemoData(env.DB, fixedDate);
    expect(reset.seeded).toBe(true);
    expect(reset.counts.appointments).toBe(8);
  });
});

describe('Phase 0 — HTTP routes & headers', () => {
  it('redirects / to /en/ and /en, /bn to trailing slash', async () => {
    const root = await req('/');
    expect(root.status).toBe(302);
    expect(root.headers.get('location')).toBe('/en/');

    const en = await req('/en');
    expect(en.status).toBe(301);
    expect(en.headers.get('location')).toBe('/en/');

    const bn = await req('/bn');
    expect(bn.status).toBe(301);
    expect(bn.headers.get('location')).toBe('/bn/');
  });

  it('renders /en/ and /bn/ hello pages with demo banner, single h1, and baseline security headers', async () => {
    await seedDemoData(env.DB, new Date('2026-12-17T06:00:00.000Z'));

    for (const [path, lang, marker] of [
      ['/en/', 'en', 'DEMO MODE'],
      ['/bn/', 'bn', 'ডেমো মোড'],
    ] as const) {
      const res = await req(path);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toContain('text/html');
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('referrer-policy')).toBe(
        'strict-origin-when-cross-origin',
      );
      // Preview iframe must not be blocked in Phase 0
      expect(res.headers.get('x-frame-options')).toBeNull();

      const body = await res.text();
      expect(body.startsWith('<!DOCTYPE html>')).toBe(true);
      expect(body).toContain(`<html lang="${lang}"`);
      expect(body).toContain(marker);
      expect(body.match(/<h1\b/g)?.length).toBe(1);
    }
  });

  it('serves /api/health with non-PII counts and noindex header', async () => {
    await seedDemoData(env.DB, new Date('2026-12-17T06:00:00.000Z'));
    const res = await req('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(res.headers.get('cache-control')).toBe('no-store');

    const json = (await res.json()) as {
      ok: boolean;
      demoMode: boolean;
      db: { connected: boolean; tablesCount: number; counts: { doctors: number } };
    };
    expect(json.ok).toBe(true);
    expect(json.demoMode).toBe(true);
    expect(json.db.connected).toBe(true);
    expect(json.db.tablesCount).toBe(16);
    expect(json.db.counts.doctors).toBe(6);
  });

  it('returns 404 for unknown routes (HTML for pages, JSON for /api/*)', async () => {
    const htmlRes = await req('/en/does-not-exist');
    expect(htmlRes.status).toBe(404);
    expect(htmlRes.headers.get('content-type')).toContain('text/html');

    const apiRes = await req('/api/nope');
    expect(apiRes.status).toBe(404);
    expect(apiRes.headers.get('content-type')).toContain('application/json');
  });
});
