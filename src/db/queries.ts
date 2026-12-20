import { and, asc, eq, inArray, notInArray } from 'drizzle-orm';
import { initialsFromName } from '../lib/format';
import type { AppDb } from './index';
import {
  appointments,
  contactInquiries,
  doctorWeeklySchedules,
  doctors,
  services,
  siteSettings,
  specializations,
} from './schema';

export interface SpecializationRow {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  iconName: string;
}

export interface DoctorRow {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  specializationId: number;
  qualification: string;
  experienceYears: number;
  languages: string;
  consultationFeeInr: number;
  defaultSlotDurationMin: number;
  roomLabel: string;
  sortOrder: number;
}

export interface DoctorListRow extends DoctorRow {
  specializationSlug: string;
  specializationNameEn: string;
  specializationNameBn: string;
  specializationIcon: string;
}

export interface ServiceRow {
  id: number;
  slug: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  tier: 'primary' | 'secondary';
  iconName: string;
  sortOrder: number;
}

export interface ClinicSettingsRow {
  clinicNameEn: string;
  clinicNameBn: string;
  clinicTaglineEn: string;
  clinicTaglineBn: string;
  clinicAddressEn: string;
  clinicAddressBn: string;
  clinicPhoneEn: string;
  clinicPhoneBn: string;
  clinicEmailEn: string;
  clinicEmailBn: string;
  clinicHoursEn: string;
  clinicHoursBn: string;
  mapEmbedNoteEn: string;
  mapEmbedNoteBn: string;
  mapEmbedUrl: string | null;
}

export interface QueueDoctorRow {
  doctorId: number;
  doctorSlug: string;
  doctorNameEn: string;
  doctorNameBn: string;
  specializationNameEn: string;
  specializationNameBn: string;
  roomLabel: string;
  currentToken: number | null;
  nextToken: number | null;
  nextInitials: string | null;
  waitingCount: number;
}

const INACTIVE_APPOINTMENT_STATUSES = ['cancelled', 'rejected', 'no_show', 'completed'] as const;

export async function listSpecializations(db: AppDb): Promise<SpecializationRow[]> {
  return db
    .select({
      id: specializations.id,
      slug: specializations.slug,
      nameEn: specializations.nameEn,
      nameBn: specializations.nameBn,
      iconName: specializations.iconName,
    })
    .from(specializations)
    .where(eq(specializations.isActive, true))
    .orderBy(asc(specializations.id));
}

export async function listDoctors(db: AppDb): Promise<DoctorListRow[]> {
  return db
    .select({
      id: doctors.id,
      slug: doctors.slug,
      nameEn: doctors.nameEn,
      nameBn: doctors.nameBn,
      specializationId: doctors.specializationId,
      qualification: doctors.qualification,
      experienceYears: doctors.experienceYears,
      languages: doctors.languages,
      consultationFeeInr: doctors.consultationFeeInr,
      defaultSlotDurationMin: doctors.defaultSlotDurationMin,
      roomLabel: doctors.roomLabel,
      sortOrder: doctors.sortOrder,
      specializationSlug: specializations.slug,
      specializationNameEn: specializations.nameEn,
      specializationNameBn: specializations.nameBn,
      specializationIcon: specializations.iconName,
    })
    .from(doctors)
    .innerJoin(specializations, eq(doctors.specializationId, specializations.id))
    .where(and(eq(doctors.isActive, true), eq(specializations.isActive, true)))
    .orderBy(asc(doctors.sortOrder), asc(doctors.id));
}

export interface DoctorShiftRow {
  weekday: number;
  startTime: string;
  endTime: string;
}

/** Returns each doctor's active weekly shift windows, keyed by doctor id. */
export async function getDoctorSchedules(db: AppDb, doctorIds: number[]): Promise<Map<number, DoctorShiftRow[]>> {
  const result = new Map<number, DoctorShiftRow[]>();
  if (doctorIds.length === 0) return result;

  const rows = await db
    .select({
      doctorId: doctorWeeklySchedules.doctorId,
      weekday: doctorWeeklySchedules.weekday,
      startTime: doctorWeeklySchedules.startTime,
      endTime: doctorWeeklySchedules.endTime,
    })
    .from(doctorWeeklySchedules)
    .where(
      and(
        inArray(doctorWeeklySchedules.doctorId, doctorIds),
        eq(doctorWeeklySchedules.isActive, true),
      ),
    )
    .orderBy(
      asc(doctorWeeklySchedules.doctorId),
      asc(doctorWeeklySchedules.startTime),
      asc(doctorWeeklySchedules.weekday),
      asc(doctorWeeklySchedules.id),
    );

  for (const row of rows) {
    const list = result.get(row.doctorId) ?? [];
    list.push({ weekday: row.weekday, startTime: row.startTime, endTime: row.endTime });
    result.set(row.doctorId, list);
  }
  return result;
}

export async function listServices(db: AppDb): Promise<ServiceRow[]> {
  return db
    .select({
      id: services.id,
      slug: services.slug,
      titleEn: services.titleEn,
      titleBn: services.titleBn,
      summaryEn: services.summaryEn,
      summaryBn: services.summaryBn,
      tier: services.tier,
      iconName: services.iconName,
      sortOrder: services.sortOrder,
    })
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.tier), asc(services.sortOrder), asc(services.id));
}

export async function getClinicSettings(db: AppDb): Promise<ClinicSettingsRow> {
  const rows = await db
    .select({
      key: siteSettings.key,
      valueEn: siteSettings.valueEn,
      valueBn: siteSettings.valueBn,
    })
    .from(siteSettings);

  const map = new Map(rows.map((row) => [row.key, row]));
  const read = (key: string) => {
    const row = map.get(key);
    return { en: row?.valueEn ?? '', bn: row?.valueBn ?? '' };
  };

  const name = read('clinic_name');
  const tagline = read('clinic_tagline');
  const address = read('clinic_address');
  const phone = read('clinic_phone');
  const email = read('clinic_email');
  const hours = read('clinic_hours');
  const mapNote = read('map_embed_note');
  const mapUrl = read('map_embed_url').en.trim();

  return {
    clinicNameEn: name.en,
    clinicNameBn: name.bn,
    clinicTaglineEn: tagline.en,
    clinicTaglineBn: tagline.bn,
    clinicAddressEn: address.en,
    clinicAddressBn: address.bn,
    clinicPhoneEn: phone.en,
    clinicPhoneBn: phone.bn,
    clinicEmailEn: email.en,
    clinicEmailBn: email.bn,
    clinicHoursEn: hours.en,
    clinicHoursBn: hours.bn,
    mapEmbedNoteEn: mapNote.en,
    mapEmbedNoteBn: mapNote.bn,
    // Only an https Google Maps embed URL is ever accepted — anything else is ignored.
    mapEmbedUrl: /^https:\/\/(?:www\.)?google\.com\/maps\/embed\?[^\s"'<>]+$/.test(mapUrl)
      ? mapUrl
      : null,
  };
}

/**
 * Public, privacy-masked queue summary for one clinic day.
 * Returns token numbers and initials only — never full names, mobiles or reasons.
 */
export async function getTodayQueue(db: AppDb, todayIso: string): Promise<QueueDoctorRow[]> {
  const rows = await db
    .select({
      appointmentId: appointments.id,
      doctorId: appointments.doctorId,
      doctorSlug: doctors.slug,
      doctorNameEn: doctors.nameEn,
      doctorNameBn: doctors.nameBn,
      roomLabel: doctors.roomLabel,
      specializationNameEn: specializations.nameEn,
      specializationNameBn: specializations.nameBn,
      tokenNumber: appointments.tokenNumber,
      status: appointments.status,
      patientName: appointments.patientName,
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .innerJoin(specializations, eq(doctors.specializationId, specializations.id))
    .where(
      and(
        eq(appointments.appointmentDate, todayIso),
        notInArray(appointments.status, [...INACTIVE_APPOINTMENT_STATUSES]),
      ),
    )
    .orderBy(asc(appointments.doctorId), asc(appointments.tokenNumber));

  const byDoctor = new Map<number, QueueDoctorRow>();
  for (const row of rows) {
    let entry = byDoctor.get(row.doctorId);
    if (!entry) {
      entry = {
        doctorId: row.doctorId,
        doctorSlug: row.doctorSlug,
        doctorNameEn: row.doctorNameEn,
        doctorNameBn: row.doctorNameBn,
        specializationNameEn: row.specializationNameEn,
        specializationNameBn: row.specializationNameBn,
        roomLabel: row.roomLabel,
        currentToken: null,
        nextToken: null,
        nextInitials: null,
        waitingCount: 0,
      };
      byDoctor.set(row.doctorId, entry);
    }

    if (row.status === 'in_consultation' && entry.currentToken === null) {
      entry.currentToken = row.tokenNumber;
    } else if (entry.nextToken === null) {
      entry.nextToken = row.tokenNumber;
      entry.nextInitials = row.patientName ? initialsFromName(row.patientName) : null;
    }

    if (row.status === 'pending' || row.status === 'confirmed' || row.status === 'checked_in') {
      entry.waitingCount += 1;
    }
  }

  return Array.from(byDoctor.values()).sort((a, b) => a.doctorId - b.doctorId);
}

export interface ContactInquiryInput {
  name: string;
  mobile: string;
  email: string | null;
  message: string;
}

export interface ContactInquiryResult {
  inquiryId: number;
  consentId: number;
}

/**
 * Persists a demo contact inquiry together with its consent log row in one D1 batch.
 */
export async function saveContactInquiry(
  db: AppDb,
  d1: D1Database,
  input: ContactInquiryInput,
  consent: { locale: 'en' | 'bn'; noticeVersion: string; purpose: string },
): Promise<ContactInquiryResult> {
  const inquiryStatement = d1
    .prepare(
      `INSERT INTO contact_inquiries (name, mobile, email, message, status) VALUES (?, ?, ?, ?, 'new')`,
    )
    .bind(input.name, input.mobile, input.email, input.message);

  const consentStatement = d1
    .prepare(
      `INSERT INTO consent_logs (user_id, subject_mobile, form_type, notice_version, purpose, locale, granted) VALUES (NULL, ?, 'contact', ?, ?, ?, 1)`,
    )
    .bind(input.mobile, consent.noticeVersion, consent.purpose, consent.locale);

  const [inquiryResult, consentResult] = await d1.batch([inquiryStatement, consentStatement]);
  const inquiryId = Number(inquiryResult?.meta?.last_row_id ?? 0);
  const consentId = Number(consentResult?.meta?.last_row_id ?? 0);
  if (!inquiryId) {
    // Fallback read (batch results without meta in some drivers/tests).
    const latest = await db
      .select({ id: contactInquiries.id })
      .from(contactInquiries)
      .orderBy(asc(contactInquiries.id));
    const fallbackId = latest.length > 0 ? latest[latest.length - 1]?.id ?? 0 : 0;
    return { inquiryId: fallbackId, consentId };
  }
  return { inquiryId, consentId };
}
