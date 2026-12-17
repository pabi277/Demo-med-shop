CREATE TABLE `appointments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`booking_code` text NOT NULL,
	`doctor_id` integer NOT NULL,
	`patient_user_id` integer,
	`family_member_id` integer,
	`patient_name` text NOT NULL,
	`age` integer NOT NULL,
	`gender` text NOT NULL,
	`mobile` text NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`appointment_date` text NOT NULL,
	`slot_time` text NOT NULL,
	`token_number` integer NOT NULL,
	`source` text DEFAULT 'online' NOT NULL,
	`status` text DEFAULT 'confirmed' NOT NULL,
	`fee_snapshot_inr` integer NOT NULL,
	`consultation_notes` text,
	`diagnosis_draft` text,
	`follow_up_date` text,
	`cancel_reason` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`patient_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`family_member_id`) REFERENCES `family_members`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_appointments_booking_code` ON `appointments` (`booking_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_appointments_active_slot` ON `appointments` (`doctor_id`,`appointment_date`,`slot_time`) WHERE "appointments"."status" NOT IN ('cancelled', 'rejected');--> statement-breakpoint
CREATE UNIQUE INDEX `idx_appointments_doctor_date_token` ON `appointments` (`doctor_id`,`appointment_date`,`token_number`);--> statement-breakpoint
CREATE INDEX `idx_appointments_doctor_date_status` ON `appointments` (`doctor_id`,`appointment_date`,`status`);--> statement-breakpoint
CREATE INDEX `idx_appointments_patient_user` ON `appointments` (`patient_user_id`);--> statement-breakpoint
CREATE INDEX `idx_appointments_mobile` ON `appointments` (`mobile`);--> statement-breakpoint
CREATE INDEX `idx_appointments_date_status` ON `appointments` (`appointment_date`,`status`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor_user_id` integer,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`summary` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_audit_logs_entity` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `idx_audit_logs_created_at` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `consent_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`subject_mobile` text NOT NULL,
	`form_type` text NOT NULL,
	`notice_version` text NOT NULL,
	`purpose` text NOT NULL,
	`locale` text DEFAULT 'en' NOT NULL,
	`granted` integer DEFAULT true NOT NULL,
	`withdrawn_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_consent_logs_user_id` ON `consent_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_consent_logs_mobile` ON `consent_logs` (`subject_mobile`);--> statement-breakpoint
CREATE TABLE `contact_inquiries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`mobile` text NOT NULL,
	`email` text,
	`message` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_contact_inquiries_status` ON `contact_inquiries` (`status`);--> statement-breakpoint
CREATE TABLE `daily_token_counters` (
	`doctor_id` integer NOT NULL,
	`appointment_date` text NOT NULL,
	`last_token_number` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`doctor_id`, `appointment_date`),
	FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `doctor_schedule_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`doctor_id` integer NOT NULL,
	`override_date` text NOT NULL,
	`type` text NOT NULL,
	`start_time` text,
	`end_time` text,
	`reason` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'approved' NOT NULL,
	`requested_by_user_id` integer,
	`reviewed_by_user_id` integer,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`requested_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`reviewed_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_overrides_doctor_date` ON `doctor_schedule_overrides` (`doctor_id`,`override_date`);--> statement-breakpoint
CREATE INDEX `idx_overrides_status` ON `doctor_schedule_overrides` (`status`);--> statement-breakpoint
CREATE TABLE `doctor_weekly_schedules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`doctor_id` integer NOT NULL,
	`weekday` integer NOT NULL,
	`shift_label` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`break_start` text,
	`break_end` text,
	`slot_duration_min` integer DEFAULT 15 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_weekly_sched_doctor_day` ON `doctor_weekly_schedules` (`doctor_id`,`weekday`);--> statement-breakpoint
CREATE TABLE `doctors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`slug` text NOT NULL,
	`name_en` text NOT NULL,
	`name_bn` text NOT NULL,
	`specialization_id` integer NOT NULL,
	`qualification` text NOT NULL,
	`experience_years` integer DEFAULT 0 NOT NULL,
	`languages` text DEFAULT 'English, Bengali' NOT NULL,
	`consultation_fee_inr` integer NOT NULL,
	`default_slot_duration_min` integer DEFAULT 15 NOT NULL,
	`bio_en` text DEFAULT '' NOT NULL,
	`bio_bn` text DEFAULT '' NOT NULL,
	`avatar_ref` text,
	`room_label` text DEFAULT 'Room 1' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`specialization_id`) REFERENCES `specializations`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_doctors_user_id` ON `doctors` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_doctors_slug` ON `doctors` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_doctors_specialization_id` ON `doctors` (`specialization_id`);--> statement-breakpoint
CREATE INDEX `idx_doctors_active_sort` ON `doctors` (`is_active`,`sort_order`);--> statement-breakpoint
CREATE TABLE `family_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`patient_user_id` integer NOT NULL,
	`full_name` text NOT NULL,
	`relation` text NOT NULL,
	`age` integer NOT NULL,
	`gender` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`patient_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_family_members_patient` ON `family_members` (`patient_user_id`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipient_user_id` integer,
	`appointment_id` integer,
	`channel` text DEFAULT 'in_app' NOT NULL,
	`event_type` text NOT NULL,
	`title_en` text NOT NULL,
	`title_bn` text NOT NULL,
	`body_en` text NOT NULL,
	`body_bn` text NOT NULL,
	`is_read` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`recipient_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_notifications_recipient_read` ON `notifications` (`recipient_user_id`,`is_read`);--> statement-breakpoint
CREATE INDEX `idx_notifications_created_at` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`receipt_number` text NOT NULL,
	`appointment_id` integer NOT NULL,
	`amount_inr` integer NOT NULL,
	`method` text DEFAULT 'cash' NOT NULL,
	`status` text DEFAULT 'paid' NOT NULL,
	`collected_by_user_id` integer,
	`paid_at` text,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`collected_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_payments_receipt_number` ON `payments` (`receipt_number`);--> statement-breakpoint
CREATE INDEX `idx_payments_appointment_id` ON `payments` (`appointment_id`);--> statement-breakpoint
CREATE INDEX `idx_payments_status_paid_at` ON `payments` (`status`,`paid_at`);--> statement-breakpoint
CREATE TABLE `services` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title_en` text NOT NULL,
	`title_bn` text NOT NULL,
	`summary_en` text NOT NULL,
	`summary_bn` text NOT NULL,
	`tier` text DEFAULT 'primary' NOT NULL,
	`icon_name` text DEFAULT 'medical-cross' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_services_slug` ON `services` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_services_tier_sort` ON `services` (`tier`,`sort_order`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`user_id` integer NOT NULL,
	`csrf_token` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_sessions_user_id` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_expires_at` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value_en` text NOT NULL,
	`value_bn` text NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `specializations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name_en` text NOT NULL,
	`name_bn` text NOT NULL,
	`icon_name` text DEFAULT 'stethoscope' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_specializations_slug` ON `specializations` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_specializations_active` ON `specializations` (`is_active`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`role` text NOT NULL,
	`full_name` text NOT NULL,
	`mobile` text NOT NULL,
	`email` text,
	`password_hash` text NOT NULL,
	`locale` text DEFAULT 'en' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_mobile` ON `users` (`mobile`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_email` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `idx_users_role` ON `users` (`role`);--> statement-breakpoint
CREATE INDEX `idx_users_active` ON `users` (`is_active`);