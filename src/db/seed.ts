import { eq, sql } from 'drizzle-orm';
import { getDb } from './index';
import {
  appointments,
  auditLogs,
  consentLogs,
  contactInquiries,
  dailyTokenCounters,
  doctorScheduleOverrides,
  doctorWeeklySchedules,
  doctors,
  familyMembers,
  notifications,
  payments,
  services,
  siteSettings,
  specializations,
  users,
} from './schema';

export const DEMO_SEED_VERSION = 'phase0-v1';

/**
 * Unusable password-hash sentinel for Phase 0 synthetic accounts.
 * Phase 3 replaces/checks versioned PBKDF2-SHA-256 hashes (100k iterations + salt + pepper).
 */
export const LOCKED_PASSWORD_SENTINEL = '!locked-phase3';

/**
 * Formats a YYYY-MM-DD calendar date in Asia/Kolkata (IST, UTC+05:30, no DST)
 * shifted by `daysOffset` whole calendar days from `referenceDate`.
 */
export function getIstDateOffset(
  daysOffset: number,
  referenceDate: Date = new Date(),
): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(referenceDate);

  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '2026');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '1');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '1');

  const utcDate = new Date(Date.UTC(year, month - 1, day + daysOffset));
  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Splits an array into fixed-size chunks so every D1 INSERT stays safely under
 * Cloudflare D1's 100-bound-parameter limit per statement.
 */
function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export interface SeedResult {
  seeded: boolean;
  reason?: string;
  version: string;
  anchorDateIst: string;
  counts: {
    users: number;
    specializations: number;
    doctors: number;
    weeklySchedules: number;
    scheduleOverrides: number;
    services: number;
    familyMembers: number;
    appointments: number;
    payments: number;
    notifications: number;
  };
}

/**
 * Populates strictly synthetic demo data (DEMO_MODE only).
 * All emails end in @demo.invalid (RFC 2606) and all phones use +9100000000xx.
 * Doctor names are stored WITHOUT the "Dr." prefix so UI never renders "Dr. Dr.".
 * Safe to call repeatedly: skips immediately when DEMO_SEED_VERSION is already present.
 */
export async function seedDemoData(
  d1: D1Database,
  referenceDate: Date = new Date(),
): Promise<SeedResult> {
  const db = getDb(d1);
  const today = getIstDateOffset(0, referenceDate);
  const yesterday = getIstDateOffset(-1, referenceDate);
  const tomorrow = getIstDateOffset(1, referenceDate);
  const plus2 = getIstDateOffset(2, referenceDate);
  const plus4 = getIstDateOffset(4, referenceDate);
  const todayCompact = today.replaceAll('-', '');
  const tomorrowCompact = tomorrow.replaceAll('-', '');
  const yesterdayCompact = yesterday.replaceAll('-', '');

  const existing = await db
    .select({ valueEn: siteSettings.valueEn })
    .from(siteSettings)
    .where(eq(siteSettings.key, 'demo_seed_version'))
    .limit(1);

  if (existing[0]?.valueEn === DEMO_SEED_VERSION) {
    return {
      seeded: false,
      reason: 'already_seeded',
      version: DEMO_SEED_VERSION,
      anchorDateIst: today,
      counts: await getDemoCounts(d1),
    };
  }

  // 1. Users (1 admin, 1 receptionist, 6 doctors, 2 demo patients)
  const userRows: Array<typeof users.$inferInsert> = [
      {
        id: 1,
        role: 'admin',
        fullName: 'Subrata Mandal (Demo Admin)',
        mobile: '+910000000001',
        email: 'admin@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 2,
        role: 'receptionist',
        fullName: 'Rina Saha (Demo Desk)',
        mobile: '+910000000002',
        email: 'reception@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'bn',
        isActive: true,
      },
      {
        id: 3,
        role: 'doctor',
        fullName: 'Arindam Sen (Sample)',
        mobile: '+910000000011',
        email: 'arindam.sen@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 4,
        role: 'doctor',
        fullName: 'Maitreyee Das (Sample)',
        mobile: '+910000000012',
        email: 'maitreyee.das@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 5,
        role: 'doctor',
        fullName: 'Souvik Chatterjee (Sample)',
        mobile: '+910000000013',
        email: 'souvik.chatterjee@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 6,
        role: 'doctor',
        fullName: 'Ananya Ghosh (Sample)',
        mobile: '+910000000014',
        email: 'ananya.ghosh@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'bn',
        isActive: true,
      },
      {
        id: 7,
        role: 'doctor',
        fullName: 'Debashis Roy (Sample)',
        mobile: '+910000000015',
        email: 'debashis.roy@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 8,
        role: 'doctor',
        fullName: 'Poulami Mukherjee (Sample)',
        mobile: '+910000000016',
        email: 'poulami.mukherjee@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'bn',
        isActive: true,
      },
      {
        id: 9,
        role: 'patient',
        fullName: 'Tanmoy Kar (Demo Patient)',
        mobile: '+910000000021',
        email: 'patient1@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'en',
        isActive: true,
      },
      {
        id: 10,
        role: 'patient',
        fullName: 'Susmita Bose (Demo Patient)',
        mobile: '+910000000022',
        email: 'patient2@demo.invalid',
        passwordHash: LOCKED_PASSWORD_SENTINEL,
        locale: 'bn',
        isActive: true,
      },
    ];
  const userBatches = chunk(userRows, 6).map((batch) =>
    db.insert(users).values(batch).onConflictDoNothing(),
  );
  await db.batch(userBatches as [(typeof userBatches)[0], ...(typeof userBatches)[0][]]);

  // 2. Specializations (6)
  await db
    .insert(specializations)
    .values([
      {
        id: 1,
        slug: 'general-medicine',
        nameEn: 'General Medicine',
        nameBn: 'জেনারেল মেডিসিন',
        iconName: 'stethoscope',
      },
      {
        id: 2,
        slug: 'pediatrics',
        nameEn: 'Pediatrics',
        nameBn: 'শিশু রোগ বিশেষজ্ঞ',
        iconName: 'baby-carriage',
      },
      {
        id: 3,
        slug: 'gynecology-obstetrics',
        nameEn: 'Gynecology & Obstetrics',
        nameBn: 'স্ত্রী ও প্রসূতি রোগ',
        iconName: 'heart-handshake',
      },
      {
        id: 4,
        slug: 'orthopedics',
        nameEn: 'Orthopedics',
        nameBn: 'অর্থোপেডিকস (হাড় ও জয়েন্ট)',
        iconName: 'bone',
      },
      {
        id: 5,
        slug: 'dermatology',
        nameEn: 'Dermatology',
        nameBn: 'চর্মরোগ বিশেষজ্ঞ',
        iconName: 'sparkles',
      },
      {
        id: 6,
        slug: 'ent',
        nameEn: 'ENT (Ear, Nose & Throat)',
        nameBn: 'নাক, কান ও গলা (ইএনটি)',
        iconName: 'ear',
      },
    ])
    .onConflictDoNothing();

  // 3. Doctors (6 synthetic sample profiles, NO "Dr." prefix in nameEn)
  const doctorRows: Array<typeof doctors.$inferInsert> = [
      {
        id: 1,
        userId: 3,
        slug: 'arindam-sen',
        nameEn: 'Arindam Sen',
        nameBn: 'অরিন্দম সেন',
        specializationId: 1,
        qualification: 'MBBS, MD (General Medicine)',
        experienceYears: 14,
        languages: 'English, Bengali, Hindi',
        consultationFeeInr: 400,
        defaultSlotDurationMin: 15,
        bioEn:
          'Sample demo profile. Covers routine adult fever, hypertension, diabetes follow-ups, and preventive health check-ups.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। প্রাপ্তবয়স্কদের সাধারণ জ্বর, উচ্চ রক্তচাপ, ডায়াবেটিস ফলো-আপ এবং নিয়মিত স্বাস্থ্য পরীক্ষা করেন।',
        roomLabel: 'Chamber 1',
        sortOrder: 1,
      },
      {
        id: 2,
        userId: 4,
        slug: 'maitreyee-das',
        nameEn: 'Maitreyee Das',
        nameBn: 'মৈত্রেয়ী দাস',
        specializationId: 2,
        qualification: 'MBBS, MD (Pediatrics)',
        experienceYears: 10,
        languages: 'English, Bengali',
        consultationFeeInr: 500,
        defaultSlotDurationMin: 15,
        bioEn:
          'Sample demo profile. Focuses on newborn care, childhood growth monitoring, immunization guidance, and pediatric infections.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। নবজাতকের যত্ন, শিশুর বৃদ্ধি পর্যবেক্ষণ, টিকাকরণ পরামর্শ এবং শিশুদের সাধারণ সংক্রমণের চিকিৎসা করেন।',
        roomLabel: 'Chamber 2',
        sortOrder: 2,
      },
      {
        id: 3,
        userId: 5,
        slug: 'souvik-chatterjee',
        nameEn: 'Souvik Chatterjee',
        nameBn: 'সৌভিক চ্যাটার্জি',
        specializationId: 4,
        qualification: 'MBBS, MS (Orthopedics)',
        experienceYears: 12,
        languages: 'English, Bengali, Hindi',
        consultationFeeInr: 600,
        defaultSlotDurationMin: 20,
        bioEn:
          'Sample demo profile. Manages joint pain, backache, sprains, fracture follow-ups, and age-related mobility care.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। জয়েন্টের ব্যথা, কোমর ব্যথা, মচকানো, হাড় ভাঙা পরবর্তী ফলো-আপ এবং চলাফেরার সমস্যার চিকিৎসা করেন।',
        roomLabel: 'Chamber 3',
        sortOrder: 3,
      },
      {
        id: 4,
        userId: 6,
        slug: 'ananya-ghosh',
        nameEn: 'Ananya Ghosh',
        nameBn: 'অনন্যা ঘোষ',
        specializationId: 3,
        qualification: 'MBBS, MS (OBG)',
        experienceYears: 11,
        languages: 'English, Bengali',
        consultationFeeInr: 550,
        defaultSlotDurationMin: 20,
        bioEn:
          'Sample demo profile. Provides antenatal check-ups, menstrual health consultations, and postnatal guidance.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। গর্ভকালীন পরীক্ষা, মাসিক সংক্রান্ত সমস্যা এবং প্রসবোত্তর যত্নের পরামর্শ দেন।',
        roomLabel: 'Chamber 4',
        sortOrder: 4,
      },
      {
        id: 5,
        userId: 7,
        slug: 'debashis-roy',
        nameEn: 'Debashis Roy',
        nameBn: 'দেবাশিস রায়',
        specializationId: 5,
        qualification: 'MBBS, DDVL (Dermatology)',
        experienceYears: 8,
        languages: 'English, Bengali, Hindi',
        consultationFeeInr: 450,
        defaultSlotDurationMin: 15,
        bioEn:
          'Sample demo profile. Consults on seasonal allergies, acne, fungal skin infections, and hair-care concerns.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। মৌসুমি অ্যালার্জি, ব্রণ, ত্বকের ছত্রাকজনিত সংক্রমণ এবং চুলের সমস্যার চিকিৎসা করেন।',
        roomLabel: 'Chamber 2',
        sortOrder: 5,
      },
      {
        id: 6,
        userId: 8,
        slug: 'poulami-mukherjee',
        nameEn: 'Poulami Mukherjee',
        nameBn: 'পৌলমী মুখার্জি',
        specializationId: 6,
        qualification: 'MBBS, MS (ENT)',
        experienceYears: 9,
        languages: 'English, Bengali',
        consultationFeeInr: 500,
        defaultSlotDurationMin: 15,
        bioEn:
          'Sample demo profile. Treats sinusitis, earache, throat infections, and routine allergy-related ENT issues.',
        bioBn:
          'নমুনা ডেমো প্রোফাইল। সাইনাস, কানে ব্যথা, গলার সংক্রমণ এবং অ্যালার্জিজনিত নাক-কান-গলার সমস্যার চিকিৎসা করেন।',
        roomLabel: 'Chamber 3',
        sortOrder: 6,
      },
    ];
  const doctorBatches = chunk(doctorRows, 4).map((batch) =>
    db.insert(doctors).values(batch).onConflictDoNothing(),
  );
  await db.batch(doctorBatches as [(typeof doctorBatches)[0], ...(typeof doctorBatches)[0][]]);

  // 4. Weekly schedules (covering every day of week across the 6 doctors so any demo day has slots)
  const weeklyRows: Array<typeof doctorWeeklySchedules.$inferInsert> = [];
  let schedId = 1;
  // Doctor 1 (General Medicine): Mon–Sat morning + evening, Sun morning
  for (let day = 0; day <= 6; day++) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 1,
      weekday: day,
      shiftLabel: 'morning',
      startTime: '09:00',
      endTime: '12:00',
      breakStart: '10:30',
      breakEnd: '10:45',
      slotDurationMin: 15,
    });
    if (day !== 0) {
      weeklyRows.push({
        id: schedId++,
        doctorId: 1,
        weekday: day,
        shiftLabel: 'evening',
        startTime: '17:00',
        endTime: '20:00',
        breakStart: null,
        breakEnd: null,
        slotDurationMin: 15,
      });
    }
  }
  // Doctor 2 (Pediatrics): Mon–Sat morning + Tue/Thu/Sat evening
  for (const day of [1, 2, 3, 4, 5, 6]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 2,
      weekday: day,
      shiftLabel: 'morning',
      startTime: '10:00',
      endTime: '13:00',
      breakStart: '11:30',
      breakEnd: '11:45',
      slotDurationMin: 15,
    });
  }
  for (const day of [2, 4, 6]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 2,
      weekday: day,
      shiftLabel: 'evening',
      startTime: '17:30',
      endTime: '19:30',
      slotDurationMin: 15,
    });
  }
  // Doctor 3 (Orthopedics): Mon/Wed/Fri/Sun evening + Tue/Sat afternoon
  for (const day of [0, 1, 3, 5]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 3,
      weekday: day,
      shiftLabel: 'evening',
      startTime: '17:00',
      endTime: '20:00',
      slotDurationMin: 20,
    });
  }
  // Doctor 4 (Gynecology): Mon/Tue/Thu/Fri/Sat morning
  for (const day of [1, 2, 4, 5, 6]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 4,
      weekday: day,
      shiftLabel: 'morning',
      startTime: '09:30',
      endTime: '12:30',
      slotDurationMin: 20,
    });
  }
  // Doctor 5 (Dermatology): Tue/Thu/Sat/Sun afternoon
  for (const day of [0, 2, 4, 6]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 5,
      weekday: day,
      shiftLabel: 'afternoon',
      startTime: '14:00',
      endTime: '17:00',
      slotDurationMin: 15,
    });
  }
  // Doctor 6 (ENT): Mon/Wed/Fri/Sat afternoon
  for (const day of [1, 3, 5, 6]) {
    weeklyRows.push({
      id: schedId++,
      doctorId: 6,
      weekday: day,
      shiftLabel: 'afternoon',
      startTime: '14:30',
      endTime: '17:30',
      slotDurationMin: 15,
    });
  }
  const weeklyBatches = chunk(weeklyRows, 8).map((batch) =>
    db.insert(doctorWeeklySchedules).values(batch).onConflictDoNothing(),
  );
  if (weeklyBatches.length > 0) {
    await db.batch(
      weeklyBatches as [(typeof weeklyBatches)[0], ...(typeof weeklyBatches)[0][]],
    );
  }

  // 5. Schedule overrides (2 sample rows: 1 approved holiday, 1 pending doctor request)
  await db
    .insert(doctorScheduleOverrides)
    .values([
      {
        id: 1,
        doctorId: 2,
        overrideDate: plus4,
        type: 'holiday',
        reason: 'Sample scheduled leave (conference)',
        status: 'approved',
        requestedByUserId: 4,
        reviewedByUserId: 1,
      },
      {
        id: 2,
        doctorId: 3,
        overrideDate: plus2,
        type: 'extra',
        startTime: '10:00',
        endTime: '12:00',
        reason: 'Sample extra morning OPD request',
        status: 'pending',
        requestedByUserId: 5,
      },
    ])
    .onConflictDoNothing();

  // 6. Services (6 primary, 2 secondary)
  await db
    .insert(services)
    .values([
      {
        id: 1,
        slug: 'general-opd',
        titleEn: 'General Physician OPD',
        titleBn: 'জেনারেল ফিজিশিয়ান ওপিডি',
        summaryEn:
          'Daily outpatient consultations for fever, seasonal illness, blood pressure, and routine check-ups.',
        summaryBn:
          'জ্বর, মৌসুমি অসুস্থতা, রক্তচাপ এবং নিয়মিত স্বাস্থ্য পরীক্ষার জন্য দৈনিক বহির্বিভাগীয় পরামর্শ।',
        tier: 'primary',
        iconName: 'stethoscope',
        sortOrder: 1,
      },
      {
        id: 2,
        slug: 'child-care',
        titleEn: 'Pediatric & Child Care',
        titleBn: 'শিশু ও নবজাতকের যত্ন',
        summaryEn:
          'Dedicated pediatric chambers for infant check-ups, nutrition advice, and childhood illnesses.',
        summaryBn:
          'নবজাতকের পরীক্ষা, পুষ্টি পরামর্শ এবং শিশুদের সাধারণ অসুস্থতার জন্য বিশেষায়িত চেম্বার।',
        tier: 'primary',
        iconName: 'baby-carriage',
        sortOrder: 2,
      },
      {
        id: 3,
        slug: 'womens-health',
        titleEn: "Women's Health & Antenatal Care",
        titleBn: 'নারী স্বাস্থ্য ও প্রসূতি সেবা',
        summaryEn:
          'Private consultations for gynecological concerns, pregnancy monitoring, and postnatal guidance.',
        summaryBn:
          'স্ত্রী রোগ, গর্ভকালীন পর্যবেক্ষণ এবং প্রসবোত্তর যত্নের জন্য গোপনীয় ও যত্নশীল পরামর্শ।',
        tier: 'primary',
        iconName: 'heart-handshake',
        sortOrder: 3,
      },
      {
        id: 4,
        slug: 'bone-joint-care',
        titleEn: 'Orthopedic & Joint Care',
        titleBn: 'অর্থোপেডিক ও জয়েন্ট কেয়ার',
        summaryEn:
          'Evaluation of joint pain, backache, minor injuries, and post-fracture follow-up care.',
        summaryBn:
          'জয়েন্টের ব্যথা, কোমর ব্যথা, হালকা চোট এবং হাড় ভাঙা পরবর্তী ফলো-আপ চিকিৎসা।',
        tier: 'primary',
        iconName: 'bone',
        sortOrder: 4,
      },
      {
        id: 5,
        slug: 'skin-allergy',
        titleEn: 'Dermatology & Skin Care',
        titleBn: 'চর্মরোগ ও ত্বকের যত্ন',
        summaryEn:
          'Consultation for allergies, acne, skin infections, and chronic dermatological care.',
        summaryBn:
          'অ্যালার্জি, ব্রণ, ত্বকের সংক্রমণ এবং দীর্ঘমেয়াদী চর্মরোগের চিকিৎসা পরামর্শ।',
        tier: 'primary',
        iconName: 'sparkles',
        sortOrder: 5,
      },
      {
        id: 6,
        slug: 'ent-care',
        titleEn: 'ENT Specialist Clinic',
        titleBn: 'ইএনটি (নাক-কান-গলা) ক্লিনিক',
        summaryEn:
          'Focused outpatient care for sinusitis, earache, throat infection, and hearing concerns.',
        summaryBn:
          'সাইনাস, কানে ব্যথা, গলার সংক্রমণ এবং শ্রবণ সংক্রান্ত সমস্যার জন্য বিশেষজ্ঞ পরামর্শ।',
        tier: 'primary',
        iconName: 'ear',
        sortOrder: 6,
      },
      {
        id: 7,
        slug: 'vitals-check',
        titleEn: 'Basic Vitals & Dressing Desk',
        titleBn: 'প্রাথমিক ভাইটালস ও ড্রেসিং ডেস্ক',
        summaryEn:
          'Blood pressure, pulse, SpO2, temperature, and basic wound dressing support before consultation.',
        summaryBn:
          'ডাক্তার দেখানোর আগে রক্তচাপ, পালস, অক্সিজেন স্তর, তাপমাত্রা এবং প্রাথমিক ড্রেসিং সহায়তা।',
        tier: 'secondary',
        iconName: 'heartbeat',
        sortOrder: 7,
      },
      {
        id: 8,
        slug: 'pharmacy-coming-soon',
        titleEn: 'Online Pharmacy (Coming Soon)',
        titleBn: 'অনলাইন ফার্মেসি (শীঘ্রই আসছে)',
        summaryEn:
          'In-store medicine counter preview. Online medicine ordering is planned for a future release.',
        summaryBn:
          'ক্লিনিক ফার্মেসি কাউন্টারের নমুনা পরিচিতি। অনলাইন ওষুধ অর্ডার পরবর্তী সংস্করণে যুক্ত হবে।',
        tier: 'secondary',
        iconName: 'pill',
        sortOrder: 8,
      },
    ])
    .onConflictDoNothing();

  // 7. Family members (3)
  await db
    .insert(familyMembers)
    .values([
      {
        id: 1,
        patientUserId: 9,
        fullName: 'Aarav Kar',
        relation: 'Son',
        age: 7,
        gender: 'male',
      },
      {
        id: 2,
        patientUserId: 9,
        fullName: 'Bimala Kar',
        relation: 'Mother',
        age: 64,
        gender: 'female',
      },
      {
        id: 3,
        patientUserId: 10,
        fullName: 'Pradip Bose',
        relation: 'Father',
        age: 68,
        gender: 'male',
      },
    ])
    .onConflictDoNothing();

  // 8. Appointments (8 across yesterday, today, tomorrow — varied statuses for queue & dashboards)
  const appointmentRows: Array<typeof appointments.$inferInsert> = [
      {
        id: 1,
        bookingCode: `BM-${yesterdayCompact}-0001`,
        doctorId: 1,
        patientUserId: 9,
        patientName: 'Tanmoy Kar (Demo Patient)',
        age: 36,
        gender: 'male',
        mobile: '+910000000021',
        reason: 'Sample routine BP follow-up',
        appointmentDate: yesterday,
        slotTime: '09:15',
        tokenNumber: 1,
        source: 'online',
        status: 'completed',
        feeSnapshotInr: 400,
        consultationNotes: 'Sample demo note: vitals stable; continue routine walking.',
        diagnosisDraft: 'Sample routine review (non-clinical demo text)',
        followUpDate: plus4,
      },
      {
        id: 2,
        bookingCode: `BM-${todayCompact}-0001`,
        doctorId: 1,
        patientUserId: 9,
        familyMemberId: 2,
        patientName: 'Bimala Kar',
        age: 64,
        gender: 'female',
        mobile: '+910000000021',
        reason: 'Sample morning fever check',
        appointmentDate: today,
        slotTime: '09:00',
        tokenNumber: 1,
        source: 'online',
        status: 'completed',
        feeSnapshotInr: 400,
      },
      {
        id: 3,
        bookingCode: `BM-${todayCompact}-0002`,
        doctorId: 1,
        patientUserId: 10,
        patientName: 'Susmita Bose (Demo Patient)',
        age: 31,
        gender: 'female',
        mobile: '+910000000022',
        reason: 'Sample seasonal cold & cough',
        appointmentDate: today,
        slotTime: '09:15',
        tokenNumber: 2,
        source: 'online',
        status: 'in_consultation',
        feeSnapshotInr: 400,
      },
      {
        id: 4,
        bookingCode: `BM-${todayCompact}-0003`,
        doctorId: 1,
        patientName: 'Koushik Dutta (Walk-in)',
        age: 42,
        gender: 'male',
        mobile: '+910000000031',
        reason: 'Sample walk-in consultation',
        appointmentDate: today,
        slotTime: '09:30',
        tokenNumber: 3,
        source: 'walk_in',
        status: 'checked_in',
        feeSnapshotInr: 400,
      },
      {
        id: 5,
        bookingCode: `BM-${todayCompact}-0004`,
        doctorId: 1,
        patientUserId: 10,
        familyMemberId: 3,
        patientName: 'Pradip Bose',
        age: 68,
        gender: 'male',
        mobile: '+910000000022',
        reason: 'Sample blood sugar review',
        appointmentDate: today,
        slotTime: '09:45',
        tokenNumber: 4,
        source: 'reception',
        status: 'confirmed',
        feeSnapshotInr: 400,
      },
      {
        id: 6,
        bookingCode: `BM-${todayCompact}-0005`,
        doctorId: 1,
        patientName: 'Ritumoni Pal (Cancelled)',
        age: 29,
        gender: 'female',
        mobile: '+910000000032',
        reason: 'Sample cancelled booking (slot released)',
        appointmentDate: today,
        slotTime: '10:00',
        tokenNumber: 5,
        source: 'online',
        status: 'cancelled',
        feeSnapshotInr: 400,
        cancelReason: 'Sample patient rescheduled to another day',
      },
      {
        id: 7,
        bookingCode: `BM-${tomorrowCompact}-0001`,
        doctorId: 2,
        patientUserId: 9,
        familyMemberId: 1,
        patientName: 'Aarav Kar',
        age: 7,
        gender: 'male',
        mobile: '+910000000021',
        reason: 'Sample pediatric routine check',
        appointmentDate: tomorrow,
        slotTime: '10:00',
        tokenNumber: 1,
        source: 'online',
        status: 'confirmed',
        feeSnapshotInr: 500,
      },
      {
        id: 8,
        bookingCode: `BM-${tomorrowCompact}-0002`,
        doctorId: 1,
        patientName: 'Dipankar Nandi (Sample)',
        age: 50,
        gender: 'male',
        mobile: '+910000000033',
        reason: 'Sample evening OPD booking',
        appointmentDate: tomorrow,
        slotTime: '17:00',
        tokenNumber: 1,
        source: 'online',
        status: 'pending',
        feeSnapshotInr: 400,
      },
    ];
  const appointmentBatches = chunk(appointmentRows, 4).map((batch) =>
    db.insert(appointments).values(batch).onConflictDoNothing(),
  );
  await db.batch(
    appointmentBatches as [
      (typeof appointmentBatches)[0],
      ...(typeof appointmentBatches)[0][],
    ],
  );

  // 9. Daily token counters matching the seeded appointments
  await db
    .insert(dailyTokenCounters)
    .values([
      { doctorId: 1, appointmentDate: yesterday, lastTokenNumber: 1 },
      { doctorId: 1, appointmentDate: today, lastTokenNumber: 5 },
      { doctorId: 2, appointmentDate: tomorrow, lastTokenNumber: 1 },
      { doctorId: 1, appointmentDate: tomorrow, lastTokenNumber: 1 },
    ])
    .onConflictDoNothing();

  // 10. Payments (3 sample cash receipts)
  await db
    .insert(payments)
    .values([
      {
        id: 1,
        receiptNumber: `RCP-${yesterdayCompact}-0001`,
        appointmentId: 1,
        amountInr: 400,
        method: 'cash',
        status: 'paid',
        collectedByUserId: 2,
        paidAt: `${yesterday}T03:40:00.000Z`,
        note: 'Sample cash receipt (demo)',
      },
      {
        id: 2,
        receiptNumber: `RCP-${todayCompact}-0001`,
        appointmentId: 2,
        amountInr: 400,
        method: 'cash',
        status: 'paid',
        collectedByUserId: 2,
        paidAt: `${today}T03:25:00.000Z`,
        note: 'Sample cash receipt (demo)',
      },
      {
        id: 3,
        receiptNumber: `RCP-${todayCompact}-0002`,
        appointmentId: 3,
        amountInr: 400,
        method: 'cash',
        status: 'paid',
        collectedByUserId: 2,
        paidAt: `${today}T03:40:00.000Z`,
        note: 'Sample cash receipt (demo)',
      },
    ])
    .onConflictDoNothing();

  // 11. Notifications (4 simulated log entries — nothing is sent externally)
  await db
    .insert(notifications)
    .values([
      {
        id: 1,
        recipientUserId: 9,
        appointmentId: 7,
        channel: 'in_app',
        eventType: 'booking',
        titleEn: 'Appointment confirmed (Sample)',
        titleBn: 'অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে (নমুনা)',
        bodyEn: `Booking BM-${tomorrowCompact}-0001 for Aarav Kar with Dr. Maitreyee Das on ${tomorrow} at 10:00 (Token #1).`,
        bodyBn: `আগামী ${tomorrow} সকাল ১০:০০ টায় ডাঃ মৈত্রেয়ী দাসের সাথে আরভ করের বুকিং BM-${tomorrowCompact}-0001 নিশ্চিত হয়েছে (টোকেন #১)।`,
      },
      {
        id: 2,
        recipientUserId: 9,
        appointmentId: 7,
        channel: 'whatsapp_sim',
        eventType: 'reminder',
        titleEn: 'WhatsApp reminder preview (Simulated)',
        titleBn: 'হোয়াটসঅ্যাপ রিমাইন্ডার প্রিভিউ (সিমুলেটেড)',
        bodyEn: `Simulated message only — not sent. Date: ${tomorrow}, Time: 10:00, Token #1, Fee: ₹500.`,
        bodyBn: `শুধুমাত্র সিমুলেটেড বার্তা — পাঠানো হয়নি। তারিখ: ${tomorrow}, সময়: ১০:০০, টোকেন #১, ফি: ₹৫০০।`,
      },
      {
        id: 3,
        recipientUserId: 10,
        appointmentId: 3,
        channel: 'in_app',
        eventType: 'queue',
        titleEn: 'Your turn is now (Token #2)',
        titleBn: 'এখন আপনার সিরিয়াল (টোকেন #২)',
        bodyEn: 'Please proceed to Chamber 1 for Dr. Arindam Sen.',
        bodyBn: 'অনুগ্রহ করে ডাঃ অরিন্দম সেনের জন্য চেম্বার ১-এ আসুন।',
      },
      {
        id: 4,
        recipientUserId: 9,
        appointmentId: 2,
        channel: 'email_sim',
        eventType: 'payment',
        titleEn: 'Cash receipt logged (Simulated)',
        titleBn: 'নগদ রসিদ সংরক্ষিত হয়েছে (সিমুলেটেড)',
        bodyEn: `Simulated receipt RCP-${todayCompact}-0001 for ₹400 recorded at reception.`,
        bodyBn: `রিসেপশনে ₹৪০০ এর নমুনা রসিদ RCP-${todayCompact}-0001 সংরক্ষিত হয়েছে।`,
      },
    ])
    .onConflictDoNothing();

  // 12. Contact inquiry (1 sample)
  await db
    .insert(contactInquiries)
    .values([
      {
        id: 1,
        name: 'Sample Visitor',
        mobile: '+910000000040',
        email: 'visitor@demo.invalid',
        message: 'Sample demo inquiry: checking evening OPD hours for Saturday.',
        status: 'new',
      },
    ])
    .onConflictDoNothing();

  // 13. Consent logs (2 sample records)
  await db
    .insert(consentLogs)
    .values([
      {
        id: 1,
        userId: 9,
        subjectMobile: '+910000000021',
        formType: 'register',
        noticeVersion: 'demo-v1',
        purpose: 'Demo appointment booking and patient portal display',
        locale: 'en',
        granted: true,
      },
      {
        id: 2,
        userId: 10,
        subjectMobile: '+910000000022',
        formType: 'booking',
        noticeVersion: 'demo-v1',
        purpose: 'ডেমো অ্যাপয়েন্টমেন্ট বুকিং ও সিরিয়াল প্রদর্শন',
        locale: 'bn',
        granted: true,
      },
    ])
    .onConflictDoNothing();

  // 14. Audit log (1 seed marker)
  await db
    .insert(auditLogs)
    .values([
      {
        id: 1,
        actorUserId: 1,
        action: 'demo.seed',
        entityType: 'system',
        entityId: DEMO_SEED_VERSION,
        summary: `Seeded synthetic demo dataset (${DEMO_SEED_VERSION}) anchored to IST ${today}`,
      },
    ])
    .onConflictDoNothing();

  // 15. Site settings (key-value bilingual clinic info — strictly synthetic placeholders)
  await db
    .insert(siteSettings)
    .values([
      {
        key: 'clinic_name',
        valueEn: 'Bhunia Medical (Demo)',
        valueBn: 'ভুঁইয়া মেডিকেল (ডেমো)',
      },
      {
        key: 'clinic_tagline',
        valueEn: 'Smart Clinic & Doctor Appointment Booking',
        valueBn: 'স্মার্ট ক্লিনিক ও ডাক্তারের সিরিয়াল বুকিং',
      },
      {
        key: 'clinic_address',
        valueEn: 'Sample Main Road, Near Station Crossing, West Bengal (Demo Address — Pending Verification)',
        valueBn: 'নমুনা মেইন রোড, স্টেশন ক্রসিং-এর কাছে, পশ্চিমবঙ্গ (ডেমো ঠিকানা — যাচাই বাকি)',
      },
      {
        key: 'clinic_phone',
        valueEn: '+91 00000 00000 (Demo)',
        valueBn: '+৯১ ০০০০০ ০০০০০ (ডেমো)',
      },
      {
        key: 'clinic_email',
        valueEn: 'desk@demo.invalid',
        valueBn: 'desk@demo.invalid',
      },
      {
        key: 'clinic_hours',
        valueEn: 'Mon–Sat: 8:30 AM – 8:30 PM · Sun: 9:00 AM – 1:00 PM (Sample)',
        valueBn: 'সোম–শনি: সকাল ৮:৩০ – রাত ৮:৩০ · রবি: সকাল ৯:০০ – দুপুর ১:০০ (নমুনা)',
      },
      {
        key: 'map_embed_note',
        valueEn: 'Owner-verified Google Maps embed URL will be added before going live.',
        valueBn: 'লাইভ করার আগে মালিক-যাচাইকৃত গুগল ম্যাপস লিংক যুক্ত করা হবে।',
      },
      {
        key: 'demo_seed_version',
        valueEn: DEMO_SEED_VERSION,
        valueBn: DEMO_SEED_VERSION,
      },
    ])
    .onConflictDoNothing();

  return {
    seeded: true,
    version: DEMO_SEED_VERSION,
    anchorDateIst: today,
    counts: await getDemoCounts(d1),
  };
}

export async function getDemoCounts(
  d1: D1Database,
): Promise<SeedResult['counts']> {
  const row = await d1
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM specializations) AS specializations,
        (SELECT COUNT(*) FROM doctors) AS doctors,
        (SELECT COUNT(*) FROM doctor_weekly_schedules) AS weeklySchedules,
        (SELECT COUNT(*) FROM doctor_schedule_overrides) AS scheduleOverrides,
        (SELECT COUNT(*) FROM services) AS services,
        (SELECT COUNT(*) FROM family_members) AS familyMembers,
        (SELECT COUNT(*) FROM appointments) AS appointments,
        (SELECT COUNT(*) FROM payments) AS payments,
        (SELECT COUNT(*) FROM notifications) AS notifications`,
    )
    .first<SeedResult['counts']>();

  return (
    row ?? {
      users: 0,
      specializations: 0,
      doctors: 0,
      weeklySchedules: 0,
      scheduleOverrides: 0,
      services: 0,
      familyMembers: 0,
      appointments: 0,
      payments: 0,
      notifications: 0,
    }
  );
}

const RESET_TABLE_ORDER = [
  'audit_logs',
  'consent_logs',
  'contact_inquiries',
  'notifications',
  'payments',
  'appointments',
  'daily_token_counters',
  'family_members',
  'doctor_schedule_overrides',
  'doctor_weekly_schedules',
  'doctors',
  'specializations',
  'sessions',
  'services',
  'site_settings',
  'users',
] as const;

/**
 * Clears all 16 tables in reverse FK order and re-seeds synthetic demo data.
 * Callers MUST gate this behind `env.DEMO_MODE === 'true'` (and admin role + CSRF once Phase 3 ships).
 */
export async function resetDemoData(
  d1: D1Database,
  referenceDate: Date = new Date(),
): Promise<SeedResult> {
  const statements = RESET_TABLE_ORDER.map((table) =>
    d1.prepare(`DELETE FROM "${table}"`),
  );
  await d1.batch(statements);

  // Reset sqlite_sequence only if the internal table exists (created once any row is inserted into an AUTOINCREMENT table).
  const db = getDb(d1);
  const seqTable = await db.all<{ name: string }>(
    sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'`,
  );
  if (seqTable.length > 0) {
    await d1
      .prepare(
        `DELETE FROM sqlite_sequence WHERE name IN (${RESET_TABLE_ORDER.map(() => '?').join(', ')})`,
      )
      .bind(...RESET_TABLE_ORDER)
      .run();
  }

  return seedDemoData(d1, referenceDate);
}
