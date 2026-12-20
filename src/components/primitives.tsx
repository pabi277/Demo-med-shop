import type { Child, FC } from 'hono/jsx';
import type { Dictionary } from '../i18n';
import type { Locale } from '../i18n/types';
import { getLocalizedPath } from '../i18n';
import { Icon, type IconName } from './icons';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'quiet';

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    'border border-navy-900 bg-navy-900 text-white hover:bg-navy-800 hover:border-navy-800',
  secondary:
    'border border-border-ui bg-white text-navy-900 hover:bg-navy-50',
  accent:
    'border border-green-700 bg-green-700 text-white hover:border-green-800 hover:bg-green-800',
  quiet:
    'border border-transparent bg-transparent text-green-800 underline underline-offset-4 hover:text-navy-900',
};

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

interface ButtonProps {
  children: Child;
  variant?: ButtonVariant;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  class?: string;
  ariaLabel?: string;
  /** Optional extra attributes (only for non-sensitive data-* hooks such as map-facade controls). */
  attrs?: Record<string, string | number | boolean | undefined>;
}

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'primary',
  href,
  type = 'button',
  disabled = false,
  class: className = '',
  ariaLabel,
  attrs,
}) => {
  const classes = `${buttonBase} ${buttonStyles[variant]} ${className}`.trim();

  if (href) {
    return (
      <a
        href={href}
        class={classes}
        aria-label={ariaLabel}
        aria-disabled={disabled ? 'true' : undefined}
        tabindex={disabled ? -1 : undefined}
        {...attrs}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      class={`${classes} disabled:cursor-not-allowed disabled:opacity-60`}
      disabled={disabled}
      aria-label={ariaLabel}
      {...attrs}
    >
      {children}
    </button>
  );
};

export type BadgeTone = 'success' | 'info' | 'warning' | 'error';

const badgeStyles: Record<BadgeTone, string> = {
  success: 'border-green-200 bg-green-50 text-green-800',
  info: 'border-navy-100 bg-navy-50 text-navy-800',
  warning: 'border-warning-border bg-warning-50 text-warning',
  error: 'border-error bg-error-50 text-error',
};

export const Badge: FC<{ tone?: BadgeTone; children: Child; class?: string }> = ({
  tone = 'info',
  children,
  class: className = '',
}) => (
  <span
    class={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeStyles[tone]} ${className}`.trim()}
  >
    {children}
  </span>
);

interface CardProps {
  title?: string;
  titleId?: string;
  eyebrow?: string;
  description?: string;
  children: Child;
  id?: string;
  class?: string;
}

export const Card: FC<CardProps> = ({
  title,
  titleId,
  eyebrow,
  description,
  children,
  id,
  class: className = '',
}) => (
  <section
    id={id}
    class={`min-w-0 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6 ${className}`.trim()}
    aria-labelledby={title && titleId ? titleId : undefined}
  >
    {eyebrow ? (
      <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-green-800">
        {eyebrow}
      </p>
    ) : null}
    {title ? (
      <h2 id={titleId} class="text-lg font-bold leading-snug text-navy-900">
        {title}
      </h2>
    ) : null}
    {description ? (
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
    ) : null}
    <div class={title || description || eyebrow ? 'mt-4' : ''}>{children}</div>
  </section>
);

export const fieldControlBase =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:bg-navy-50';

export const fieldLabelBase = 'block text-sm font-semibold text-navy-900';

interface InputFieldProps {
  id: string;
  label: string;
  name?: string;
  type?: 'text' | 'email' | 'tel' | 'search' | 'password';
  value?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  maxLength?: number;
  inputMode?: 'text' | 'tel' | 'email' | 'numeric' | 'search';
  autocomplete?: string;
}

export const InputField: FC<InputFieldProps> = ({
  id,
  label,
  name,
  type = 'text',
  value,
  placeholder,
  hint,
  error,
  required = false,
  readOnly = false,
  disabled = false,
  maxLength,
  inputMode,
  autocomplete,
}) => {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div class="space-y-1.5">
      <label for={id} class={fieldLabelBase}>
        {label}
        {required ? <span class="ml-1 text-error" aria-hidden="true">*</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        readonly={readOnly}
        disabled={disabled}
        maxlength={maxLength}
        inputmode={inputMode}
        autocomplete={autocomplete}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        class={`min-h-11 ${fieldControlBase} ${error ? 'border-error' : 'border-border-ui'}`}
      />
      {hint ? (
        <p id={`${id}-hint`} class="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} class="text-xs font-medium leading-relaxed text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
};

interface TextareaFieldProps {
  id: string;
  label: string;
  name?: string;
  value?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  rows?: number;
  maxLength?: number;
}

export const TextareaField: FC<TextareaFieldProps> = ({
  id,
  label,
  name,
  value,
  placeholder,
  hint,
  error,
  required = false,
  rows = 5,
  maxLength,
}) => {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div class="space-y-1.5">
      <label for={id} class={fieldLabelBase}>
        {label}
        {required ? <span class="ml-1 text-error" aria-hidden="true">*</span> : null}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        maxlength={maxLength}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        class={`${fieldControlBase} ${error ? 'border-error' : 'border-border-ui'}`}
      >
        {value}
      </textarea>
      {hint ? (
        <p id={`${id}-hint`} class="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} class="text-xs font-medium leading-relaxed text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
};

interface CheckboxFieldProps {
  id: string;
  label: string;
  name?: string;
  value?: string;
  checked?: boolean;
  hint?: string;
  error?: string;
  required?: boolean;
}

/**
 * Consent-style checkbox that is ALWAYS rendered unticked unless the caller
 * explicitly passes `checked` (never pre-checked for consent).
 */
export const CheckboxField: FC<CheckboxFieldProps> = ({
  id,
  label,
  name,
  value = 'on',
  checked = false,
  hint,
  error,
  required = false,
}) => {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div class="space-y-1.5">
      <label
        class={`flex items-start gap-3 rounded-xl border p-3.5 text-sm leading-relaxed text-navy-900 ${
          error ? 'border-error bg-error-50' : 'border-border-ui bg-white'
        }`}
      >
        <input
          id={id}
          name={name}
          type="checkbox"
          value={value}
          checked={checked}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy || undefined}
          class="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-border-ui accent-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
        />
        <span>
          <span class="font-semibold">{label}</span>
          {required ? (
            <span class="ml-1 font-normal text-error" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
      </label>
      {hint ? (
        <p id={`${id}-hint`} class="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} class="text-xs font-medium leading-relaxed text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
};

export interface DataTableColumn {
  key: string;
  label: string;
}

export type DataTableRow = Record<string, string | number>;

interface DataTableProps {
  caption: string;
  columns: DataTableColumn[];
  rows: DataTableRow[];
}

export const DataTable: FC<DataTableProps> = ({ caption, columns, rows }) => (
  <section
    class="overflow-x-auto rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
    aria-label={caption}
    tabindex={0}
  >
    <table class="w-full min-w-80 border-collapse text-left text-sm">
      <caption class="sr-only">{caption}</caption>
      <thead class="bg-navy-50 text-navy-900">
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope="col" class="px-3 py-2.5 font-semibold">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody class="divide-y divide-border">
        {rows.map((row, rowIndex) => (
          <tr key={`row-${rowIndex}`} class="bg-white">
            {columns.map((column) => (
              <td key={`${rowIndex}-${column.key}`} class="px-3 py-2.5 text-ink-muted">
                {row[column.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </section>
);

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

const alertStyles: Record<AlertTone, string> = {
  info: 'border-navy-100 bg-navy-50 text-navy-900',
  success: 'border-green-200 bg-green-50 text-green-800',
  warning: 'border-warning-border bg-warning-50 text-warning',
  error: 'border-error bg-error-50 text-error',
};

const alertIcons: Record<AlertTone, IconName> = {
  info: 'info-circle',
  success: 'circle-check',
  warning: 'alert-circle',
  error: 'alert-circle',
};

export const Alert: FC<{
  tone?: AlertTone;
  title: string;
  children: Child;
  id?: string;
}> = ({ tone = 'info', title, children, id }) => (
  <div
    id={id}
    class={`flex gap-3 rounded-xl border p-4 ${alertStyles[tone]}`}
    role={tone === 'error' ? 'alert' : 'status'}
    aria-live={tone === 'error' ? 'assertive' : 'polite'}
  >
    <Icon name={alertIcons[tone]} size={20} class="mt-0.5 shrink-0" />
    <div>
      <h3 class="text-sm font-bold">{title}</h3>
      <p class="mt-1 text-sm leading-relaxed">{children}</p>
    </div>
  </div>
);

export const LoadingState: FC<{ label: string }> = ({ label }) => (
  <div class="flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-sm text-ink-muted" role="status" aria-live="polite">
    <span
      class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-green-700 border-r-transparent"
      aria-hidden="true"
    />
    <span>{label}</span>
  </div>
);

export const EmptyState: FC<{ title: string; body: string }> = ({ title, body }) => (
  <div class="rounded-xl border border-border bg-white p-5 text-center" role="status">
    <Icon name="heart-rate-monitor" size={24} class="mx-auto text-green-800" />
    <h3 class="mt-2 text-sm font-bold text-navy-900">{title}</h3>
    <p class="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
  </div>
);

export const ErrorState: FC<{ title: string; body: string }> = ({ title, body }) => (
  <div class="rounded-xl border border-error bg-error-50 p-4" role="alert" aria-live="assertive">
    <div class="flex items-start gap-3 text-error">
      <Icon name="alert-circle" size={20} class="mt-0.5 shrink-0" />
      <div>
        <h3 class="text-sm font-bold">{title}</h3>
        <p class="mt-1 text-sm leading-relaxed">{body}</p>
      </div>
    </div>
  </div>
);

export const DemoModeBanner: FC<{ isDemo: boolean; message: string }> = ({
  isDemo,
  message,
}) =>
  isDemo ? (
    <div
      role="note"
      class="border-b border-warning-border bg-warning-50 px-4 py-2.5 text-warning"
    >
      <div class="mx-auto flex max-w-6xl items-start justify-center gap-2 text-center text-xs font-semibold leading-relaxed sm:text-sm">
        <Icon name="alert-circle" size={18} class="mt-0.5 shrink-0" />
        <p>{message}</p>
      </div>
    </div>
  ) : null;

export const LanguageToggle: FC<{
  locale: Locale;
  suffix: string;
  messages: Dictionary;
}> = ({ locale, suffix, messages }) => (
  <nav aria-label={messages.languageNavigation} class="flex items-center gap-1 text-sm">
    <a
      href={getLocalizedPath('en', suffix)}
      hreflang="en"
      lang="en"
      aria-current={locale === 'en' ? 'page' : undefined}
      class={`min-h-11 rounded-md px-2.5 py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${locale === 'en' ? 'text-navy-900' : 'text-ink-muted hover:text-navy-900'}`}
    >
      EN
    </a>
    <span aria-hidden="true" class="text-border-ui">|</span>
    <a
      href={getLocalizedPath('bn', suffix)}
      hreflang="bn"
      lang="bn"
      aria-current={locale === 'bn' ? 'page' : undefined}
      class={`min-h-11 rounded-md px-2.5 py-2 font-bengali font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${locale === 'bn' ? 'text-navy-900' : 'text-ink-muted hover:text-navy-900'}`}
    >
      বাংলা
    </a>
  </nav>
);

const navLinkBase =
  'inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700';

interface NavItem {
  suffix: string;
  label: string;
}

function getPublicNavItems(messages: Dictionary): NavItem[] {
  return [
    { suffix: '/', label: messages.nav.home },
    { suffix: '/about', label: messages.nav.about },
    { suffix: '/services', label: messages.nav.services },
    { suffix: '/pharmacy', label: messages.nav.pharmacy },
    { suffix: '/faq', label: messages.nav.faq },
    { suffix: '/contact', label: messages.nav.contact },
  ];
}

function normalizeSuffix(suffix: string | undefined): string {
  if (!suffix || suffix === '') return '/';
  return suffix.startsWith('/') ? suffix : `/${suffix}`;
}

interface SiteHeaderProps {
  locale: Locale;
  suffix: string;
  activeSuffix?: string;
  messages: Dictionary;
  isDemo: boolean;
  showDesignLink: boolean;
}

const NavigationLinks: FC<{
  locale: Locale;
  messages: Dictionary;
  showDesignLink: boolean;
  activeSuffix?: string;
  onMobile?: boolean;
}> = ({ locale, messages, showDesignLink, activeSuffix, onMobile = false }) => {
  const active = normalizeSuffix(activeSuffix);
  const items = getPublicNavItems(messages);
  return (
    <nav
      aria-label={onMobile ? messages.header.mobileNavigation : messages.header.primaryNavigation}
      class={onMobile ? 'grid gap-1' : 'hidden items-center lg:flex'}
    >
      {items.map((item) => {
        const isActive = active === item.suffix;
        return (
          <a
            key={item.suffix}
            href={getLocalizedPath(locale, item.suffix)}
            aria-current={isActive ? 'page' : undefined}
            class={`${navLinkBase} ${isActive ? 'bg-navy-50' : ''}`}
          >
            {item.label}
          </a>
        );
      })}
      {showDesignLink ? (
        <a
          href={getLocalizedPath(locale, '/demo-tokens')}
          class={navLinkBase}
        >
          {messages.nav.designKit}
        </a>
      ) : null}
    </nav>
  );
};

export const SiteHeader: FC<SiteHeaderProps> = ({
  locale,
  suffix,
  activeSuffix,
  messages,
  isDemo,
  showDesignLink,
}) => (
  <header class="border-b border-border bg-white">
    <div class="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
      <a
        href={getLocalizedPath(locale, '/')}
        class="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 sm:gap-3"
      >
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
          <Icon name="medical-cross" size={23} />
        </span>
        <span class="min-w-0">
          <span class="flex flex-wrap items-center gap-1.5">
            <span class="truncate text-sm font-bold tracking-tight text-navy-900 sm:text-base">
              {messages.brand}
            </span>
            {isDemo ? <Badge tone="warning">{messages.demoBadge}</Badge> : null}
          </span>
          <span class="hidden truncate text-xs text-ink-muted sm:block">
            {messages.tagline}
          </span>
        </span>
      </a>

      <NavigationLinks
        locale={locale}
        messages={messages}
        showDesignLink={showDesignLink}
        activeSuffix={activeSuffix}
      />

      <div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <LanguageToggle locale={locale} suffix={suffix} messages={messages} />
        <details class="relative lg:hidden">
          <summary
            class="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-border-ui bg-white text-navy-900 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            aria-label={messages.header.openMenu}
          >
            <Icon name="menu" size={21} />
            <span class="sr-only">{messages.header.menu}</span>
          </summary>
          <div class="absolute right-0 top-full z-40 mt-2 min-w-52 rounded-xl border border-border bg-white p-2 shadow-card">
            <NavigationLinks
              locale={locale}
              messages={messages}
              showDesignLink={showDesignLink}
              activeSuffix={activeSuffix}
              onMobile
            />
          </div>
        </details>
      </div>
    </div>
  </header>
);

export const SafeDemoWhatsAppButton: FC<{ messages: Dictionary }> = ({
  messages,
}) => (
  <div class="relative">
    <button
      type="button"
      class={`${buttonBase} border border-green-700 bg-green-700 text-white hover:bg-green-800 hover:border-green-800`}
      popovertarget="safe-whatsapp-demo-panel"
      aria-controls="safe-whatsapp-demo-panel"
      aria-haspopup="dialog"
    >
      <Icon name="brand-whatsapp" size={19} />
      <span>{messages.footer.whatsappButton}</span>
    </button>
    <div
      id="safe-whatsapp-demo-panel"
      popover="auto"
      role="dialog"
      aria-labelledby="safe-whatsapp-demo-title"
      class="m-4 max-w-sm rounded-2xl border border-border bg-white p-5 text-navy-900 shadow-card backdrop:bg-navy-900/40"
    >
      <h2 id="safe-whatsapp-demo-title" class="text-base font-bold">
        {messages.footer.whatsappDialogTitle}
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-ink-muted">
        {messages.footer.whatsappDialogBody}
      </p>
      <button
        type="button"
        class={`${buttonBase} mt-4 border border-border-ui bg-white text-navy-900 hover:bg-navy-50`}
        popovertarget="safe-whatsapp-demo-panel"
        popovertargetaction="hide"
      >
        <Icon name="x" size={17} />
        {messages.footer.whatsappClose}
      </button>
    </div>
  </div>
);

export const SiteFooter: FC<{
  locale: Locale;
  messages: Dictionary;
  isDemo: boolean;
}> = ({ locale, messages, isDemo }) => (
  <footer class="mt-auto border-t border-border bg-white">
    <div class="mx-auto max-w-6xl px-4 py-5 sm:px-6">
      <nav
        aria-label={messages.footer.navLabel}
        class="flex flex-wrap items-center gap-x-1 gap-y-0.5"
      >
        {getPublicNavItems(messages).map((item) => (
          <a
            key={item.suffix}
            href={getLocalizedPath(locale, item.suffix)}
            class="inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-semibold text-navy-900 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div class="mt-2 flex flex-col items-center justify-between gap-4 border-t border-border pt-4 text-center sm:flex-row sm:text-left">
        <p class="max-w-2xl text-xs leading-relaxed text-ink-muted">
          {isDemo ? messages.footer.noteDemo : messages.footer.noteStandard}
        </p>
        <SafeDemoWhatsAppButton messages={messages} />
      </div>
    </div>
  </footer>
);
