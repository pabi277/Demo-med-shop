import { z } from 'zod';
import type { Dictionary } from '../i18n';

/**
 * Normalizes a submitted Indian mobile number: strips spaces, dashes and an
 * optional +91 / 0 prefix, then requires 10 digits starting with 6–9.
 * Returns `null` when the input cannot be a valid Indian mobile number.
 */
export function normalizeIndianMobile(input: string): string | null {
  const cleaned = input.replace(/[\s-]/g, '');
  const withoutPrefix = cleaned
    .replace(/^\+91/, '')
    .replace(/^0(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(withoutPrefix)) return null;
  return withoutPrefix;
}

const optionalEmail = z
  .string()
  .trim()
  .max(120)
  .refine((value) => value === '' || z.email().safeParse(value).success, {
    message: 'invalid_email',
  });

const mobileField = z
  .string()
  .trim()
  .min(1, { message: 'required' })
  .max(24, { message: 'too_long' })
  .transform((value, ctx) => {
    const normalized = normalizeIndianMobile(value);
    if (normalized === null) {
      ctx.addIssue({ code: 'custom', message: 'invalid_mobile' });
      return z.NEVER;
    }
    return `+91${normalized}`;
  });

export const contactInquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'too_short' })
    .max(80, { message: 'too_long' }),
  mobile: mobileField,
  email: optionalEmail,
  message: z
    .string()
    .trim()
    .min(10, { message: 'too_short' })
    .max(1000, { message: 'too_long' }),
  consent: z.literal('on', { message: 'consent_required' }),
  website: z.string().max(0).optional().or(z.literal('')),
});

export interface ContactFormValues {
  name: string;
  mobile: string;
  email: string;
  message: string;
  consent: boolean;
}

export type ContactField = 'name' | 'mobile' | 'email' | 'message' | 'consent';

export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export interface ContactParseResult {
  success: boolean;
  /** Normalized values on success; the raw submitted text on failure for redisplay. */
  values: ContactFormValues;
  data?: {
    name: string;
    mobile: string;
    email: string | null;
    message: string;
  };
  errors: ContactFieldErrors;
  /** True when the honeypot field was filled — callers should treat as silently accepted. */
  honeypot: boolean;
}

function readField(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value : '';
}

function mapContactErrors(issues: z.ZodIssue[], messages: Dictionary['contact']['errors']): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (
      (field === 'name' || field === 'mobile' || field === 'email' || field === 'message' || field === 'consent') &&
      !errors[field]
    ) {
      errors[field] = messages[field];
    }
  }
  return errors;
}

export function parseContactForm(
  form: FormData,
  messages: Dictionary['contact']['errors'],
): ContactParseResult {
  const hasConsent = ['on', 'true', '1'].includes(readField(form, 'consent'));
  const raw: ContactFormValues = {
    name: readField(form, 'name'),
    mobile: readField(form, 'mobile'),
    email: readField(form, 'email'),
    message: readField(form, 'message'),
    consent: hasConsent,
  };
  const website = readField(form, 'website');
  const honeypot = website.trim().length > 0;

  const parsed = contactInquirySchema.safeParse({
    name: raw.name,
    mobile: raw.mobile,
    email: raw.email,
    message: raw.message,
    consent: hasConsent ? 'on' : '',
    website: '',
  });

  if (!parsed.success) {
    return {
      success: false,
      values: raw,
      errors: mapContactErrors(parsed.error.issues, messages),
      honeypot,
    };
  }

  return {
    success: true,
    values: raw,
    data: {
      name: parsed.data.name,
      mobile: parsed.data.mobile,
      email: parsed.data.email === '' ? null : parsed.data.email,
      message: parsed.data.message,
    },
    errors: {},
    honeypot,
  };
}

/** Notice version recorded with each contact-form consent row (demo). */
export const CONTACT_CONSENT_NOTICE_VERSION = 'phase1-v1';
export const CONTACT_CONSENT_PURPOSE = 'Demo contact inquiry reply and workflow demonstration';
