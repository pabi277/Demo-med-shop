import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

const nowIso = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

export const users = sqliteTable(
  'users',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    role: text('role', {
      enum: ['admin', 'doctor', 'patient', 'receptionist'],
    }).notNull(),
    fullName: text('full_name').notNull(),
    mobile: text('mobile').notNull(),
    email: text('email'),
    passwordHash: text('password_hash').notNull(),
    locale: text('locale', { enum: ['en', 'bn'] }).notNull().default('en'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull().default(nowIso),
    updatedAt: text('updated_at').notNull().default(nowIso),
  },
  (table) => [
    uniqueIndex('idx_users_mobile').on(table.mobile),
    uniqueIndex('idx_users_email').on(table.email),
    index('idx_users_role').on(table.role),
    index('idx_users_active').on(table.isActive),
  ],
);

export const sessions = sqliteTable(
  'sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    csrfToken: text('csrf_token').notNull(),
    expiresAt: text('expires_at').notNull(),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    index('idx_sessions_user_id').on(table.userId),
    index('idx_sessions_expires_at').on(table.expiresAt),
  ],
);

export const specializations = sqliteTable(
  'specializations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    nameEn: text('name_en').notNull(),
    nameBn: text('name_bn').notNull(),
    iconName: text('icon_name').notNull().default('stethoscope'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  },
  (table) => [
    uniqueIndex('idx_specializations_slug').on(table.slug),
    index('idx_specializations_active').on(table.isActive),
  ],
);

export const doctors = sqliteTable(
  'doctors',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    /** Stored WITHOUT the "Dr." prefix so UI never renders "Dr. Dr.". */
    nameEn: text('name_en').notNull(),
    nameBn: text('name_bn').notNull(),
    specializationId: integer('specialization_id')
      .notNull()
      .references(() => specializations.id, { onDelete: 'restrict' }),
    qualification: text('qualification').notNull(),
    experienceYears: integer('experience_years').notNull().default(0),
    languages: text('languages').notNull().default('English, Bengali'),
    consultationFeeInr: integer('consultation_fee_inr').notNull(),
    defaultSlotDurationMin: integer('default_slot_duration_min')
      .notNull()
      .default(15),
    bioEn: text('bio_en').notNull().default(''),
    bioBn: text('bio_bn').notNull().default(''),
    avatarRef: text('avatar_ref'),
    roomLabel: text('room_label').notNull().default('Room 1'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [
    uniqueIndex('idx_doctors_user_id').on(table.userId),
    uniqueIndex('idx_doctors_slug').on(table.slug),
    index('idx_doctors_specialization_id').on(table.specializationId),
    index('idx_doctors_active_sort').on(table.isActive, table.sortOrder),
  ],
);

export const doctorWeeklySchedules = sqliteTable(
  'doctor_weekly_schedules',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    doctorId: integer('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    /** 0 = Sunday .. 6 = Saturday */
    weekday: integer('weekday').notNull(),
    shiftLabel: text('shift_label', {
      enum: ['morning', 'afternoon', 'evening'],
    }).notNull(),
    startTime: text('start_time').notNull(),
    endTime: text('end_time').notNull(),
    breakStart: text('break_start'),
    breakEnd: text('break_end'),
    slotDurationMin: integer('slot_duration_min').notNull().default(15),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  },
  (table) => [
    index('idx_weekly_sched_doctor_day').on(table.doctorId, table.weekday),
  ],
);

export const doctorScheduleOverrides = sqliteTable(
  'doctor_schedule_overrides',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    doctorId: integer('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    overrideDate: text('override_date').notNull(),
    type: text('type', { enum: ['holiday', 'blocked', 'extra'] }).notNull(),
    startTime: text('start_time'),
    endTime: text('end_time'),
    reason: text('reason').notNull().default(''),
    status: text('status', { enum: ['approved', 'pending', 'rejected'] })
      .notNull()
      .default('approved'),
    requestedByUserId: integer('requested_by_user_id').references(
      () => users.id,
      { onDelete: 'set null' },
    ),
    reviewedByUserId: integer('reviewed_by_user_id').references(
      () => users.id,
      { onDelete: 'set null' },
    ),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    index('idx_overrides_doctor_date').on(table.doctorId, table.overrideDate),
    index('idx_overrides_status').on(table.status),
  ],
);

export const familyMembers = sqliteTable(
  'family_members',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    patientUserId: integer('patient_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    fullName: text('full_name').notNull(),
    relation: text('relation').notNull(),
    age: integer('age').notNull(),
    gender: text('gender', { enum: ['male', 'female', 'other'] }).notNull(),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [index('idx_family_members_patient').on(table.patientUserId)],
);

export const appointments = sqliteTable(
  'appointments',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    bookingCode: text('booking_code').notNull(),
    doctorId: integer('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'restrict' }),
    patientUserId: integer('patient_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    familyMemberId: integer('family_member_id').references(
      () => familyMembers.id,
      { onDelete: 'set null' },
    ),
    patientName: text('patient_name').notNull(),
    age: integer('age').notNull(),
    gender: text('gender', { enum: ['male', 'female', 'other'] }).notNull(),
    mobile: text('mobile').notNull(),
    reason: text('reason').notNull().default(''),
    /** YYYY-MM-DD (Asia/Kolkata clinic local date) */
    appointmentDate: text('appointment_date').notNull(),
    /** HH:MM (24-hour clinic local slot start) */
    slotTime: text('slot_time').notNull(),
    tokenNumber: integer('token_number').notNull(),
    source: text('source', {
      enum: ['online', 'walk_in', 'reception'],
    })
      .notNull()
      .default('online'),
    status: text('status', {
      enum: [
        'pending',
        'confirmed',
        'checked_in',
        'in_consultation',
        'completed',
        'cancelled',
        'rejected',
        'no_show',
      ],
    })
      .notNull()
      .default('confirmed'),
    feeSnapshotInr: integer('fee_snapshot_inr').notNull(),
    consultationNotes: text('consultation_notes'),
    diagnosisDraft: text('diagnosis_draft'),
    followUpDate: text('follow_up_date'),
    cancelReason: text('cancel_reason'),
    createdAt: text('created_at').notNull().default(nowIso),
    updatedAt: text('updated_at').notNull().default(nowIso),
  },
  (table) => [
    uniqueIndex('idx_appointments_booking_code').on(table.bookingCode),
    uniqueIndex('idx_appointments_active_slot')
      .on(table.doctorId, table.appointmentDate, table.slotTime)
      .where(sql`${table.status} NOT IN ('cancelled', 'rejected')`),
    uniqueIndex('idx_appointments_doctor_date_token').on(
      table.doctorId,
      table.appointmentDate,
      table.tokenNumber,
    ),
    index('idx_appointments_doctor_date_status').on(
      table.doctorId,
      table.appointmentDate,
      table.status,
    ),
    index('idx_appointments_patient_user').on(table.patientUserId),
    index('idx_appointments_mobile').on(table.mobile),
    index('idx_appointments_date_status').on(
      table.appointmentDate,
      table.status,
    ),
  ],
);

export const dailyTokenCounters = sqliteTable(
  'daily_token_counters',
  {
    doctorId: integer('doctor_id')
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    appointmentDate: text('appointment_date').notNull(),
    lastTokenNumber: integer('last_token_number').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.doctorId, table.appointmentDate] }),
  ],
);

export const payments = sqliteTable(
  'payments',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    receiptNumber: text('receipt_number').notNull(),
    appointmentId: integer('appointment_id')
      .notNull()
      .references(() => appointments.id, { onDelete: 'restrict' }),
    amountInr: integer('amount_inr').notNull(),
    method: text('method', { enum: ['cash', 'razorpay_future'] })
      .notNull()
      .default('cash'),
    status: text('status', { enum: ['unpaid', 'paid', 'refunded'] })
      .notNull()
      .default('paid'),
    collectedByUserId: integer('collected_by_user_id').references(
      () => users.id,
      { onDelete: 'set null' },
    ),
    paidAt: text('paid_at'),
    note: text('note').notNull().default(''),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    uniqueIndex('idx_payments_receipt_number').on(table.receiptNumber),
    index('idx_payments_appointment_id').on(table.appointmentId),
    index('idx_payments_status_paid_at').on(table.status, table.paidAt),
  ],
);

export const notifications = sqliteTable(
  'notifications',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    recipientUserId: integer('recipient_user_id').references(() => users.id, {
      onDelete: 'cascade',
    }),
    appointmentId: integer('appointment_id').references(() => appointments.id, {
      onDelete: 'set null',
    }),
    channel: text('channel', {
      enum: ['in_app', 'email_sim', 'whatsapp_sim', 'sms_sim'],
    })
      .notNull()
      .default('in_app'),
    eventType: text('event_type', {
      enum: [
        'booking',
        'reminder',
        'cancel',
        'reschedule',
        'schedule_change',
        'payment',
        'follow_up',
        'queue',
      ],
    }).notNull(),
    titleEn: text('title_en').notNull(),
    titleBn: text('title_bn').notNull(),
    bodyEn: text('body_en').notNull(),
    bodyBn: text('body_bn').notNull(),
    isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    index('idx_notifications_recipient_read').on(
      table.recipientUserId,
      table.isRead,
    ),
    index('idx_notifications_created_at').on(table.createdAt),
  ],
);

export const services = sqliteTable(
  'services',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    titleEn: text('title_en').notNull(),
    titleBn: text('title_bn').notNull(),
    summaryEn: text('summary_en').notNull(),
    summaryBn: text('summary_bn').notNull(),
    tier: text('tier', { enum: ['primary', 'secondary'] })
      .notNull()
      .default('primary'),
    iconName: text('icon_name').notNull().default('medical-cross'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [
    uniqueIndex('idx_services_slug').on(table.slug),
    index('idx_services_tier_sort').on(table.tier, table.sortOrder),
  ],
);

export const siteSettings = sqliteTable('site_settings', {
  key: text('key').primaryKey(),
  valueEn: text('value_en').notNull(),
  valueBn: text('value_bn').notNull(),
  updatedAt: text('updated_at').notNull().default(nowIso),
});

export const contactInquiries = sqliteTable(
  'contact_inquiries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    mobile: text('mobile').notNull(),
    email: text('email'),
    message: text('message').notNull(),
    status: text('status', { enum: ['new', 'reviewed'] })
      .notNull()
      .default('new'),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [index('idx_contact_inquiries_status').on(table.status)],
);

export const consentLogs = sqliteTable(
  'consent_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    subjectMobile: text('subject_mobile').notNull(),
    formType: text('form_type', {
      enum: ['register', 'booking', 'contact', 'walk_in'],
    }).notNull(),
    noticeVersion: text('notice_version').notNull(),
    purpose: text('purpose').notNull(),
    locale: text('locale', { enum: ['en', 'bn'] }).notNull().default('en'),
    granted: integer('granted', { mode: 'boolean' }).notNull().default(true),
    withdrawnAt: text('withdrawn_at'),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    index('idx_consent_logs_user_id').on(table.userId),
    index('idx_consent_logs_mobile').on(table.subjectMobile),
  ],
);

export const auditLogs = sqliteTable(
  'audit_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    actorUserId: integer('actor_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    summary: text('summary').notNull(),
    createdAt: text('created_at').notNull().default(nowIso),
  },
  (table) => [
    index('idx_audit_logs_entity').on(table.entityType, table.entityId),
    index('idx_audit_logs_created_at').on(table.createdAt),
  ],
);

export const schema = {
  users,
  sessions,
  specializations,
  doctors,
  doctorWeeklySchedules,
  doctorScheduleOverrides,
  familyMembers,
  appointments,
  dailyTokenCounters,
  payments,
  notifications,
  services,
  siteSettings,
  contactInquiries,
  consentLogs,
  auditLogs,
};
