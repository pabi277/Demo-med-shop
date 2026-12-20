import type { Child, FC } from 'hono/jsx';
import type { Dictionary, Locale } from '../i18n';
import { getLocalizedPath } from '../i18n';
import { IconSprite } from './icons';
import {
  DemoModeBanner,
  SiteFooter,
  SiteHeader,
} from './primitives';

interface SiteShellProps {
  locale: Locale;
  messages: Dictionary;
  origin: string;
  suffix: string;
  /** Current page suffix without the locale prefix; used to mark the active nav link. */
  activeSuffix?: string;
  isDemo: boolean;
  isPreview: boolean;
  title: string;
  description: string;
  noindex?: boolean;
  /** Optional path to a deferred client script for this page (e.g. `/assets/site.js`). */
  scriptSrc?: string;
  children: Child;
}

export const SiteShell: FC<SiteShellProps> = ({
  locale,
  messages,
  origin,
  suffix,
  activeSuffix,
  isDemo,
  isPreview,
  title,
  description,
  noindex = false,
  scriptSrc,
  children,
}) => {
  const canonical = new URL(getLocalizedPath(locale, suffix), origin).href;
  const englishAlternate = new URL(getLocalizedPath('en', suffix), origin).href;
  const bengaliAlternate = new URL(getLocalizedPath('bn', suffix), origin).href;
  const latinFont = '/assets/fonts/plus-jakarta-sans-latin-variable.woff2';
  const bengaliFont = '/assets/fonts/noto-sans-bengali-variable.woff2';
  const activeFont = locale === 'bn' ? bengaliFont : latinFont;

  return (
    <html lang={locale} dir="ltr">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0B2545" />
        <meta name="description" content={description} />
        {noindex ? <meta name="robots" content="noindex, nofollow" /> : null}
        <title>{title}</title>
        <link rel="canonical" href={canonical} />
        <link rel="alternate" hreflang="en" href={englishAlternate} />
        <link rel="alternate" hreflang="bn" href={bengaliAlternate} />
        <link rel="alternate" hreflang="x-default" href={englishAlternate} />
        <link
          rel="preload"
          href={activeFont}
          as="font"
          type="font/woff2"
          crossorigin="anonymous"
        />
        <link rel="stylesheet" href="/assets/app.css" />
        {scriptSrc ? <script src={scriptSrc} defer></script> : null}
      </head>
      <body class="flex min-h-screen flex-col bg-surface text-navy-900 antialiased">
        <IconSprite />
        <a
          href="#main-content"
          class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-3 focus:text-white focus:outline-none focus:ring-2 focus:ring-green-700"
        >
          {messages.skipLink}
        </a>
        <DemoModeBanner isDemo={isDemo} message={messages.demo.banner} />
        <SiteHeader
          locale={locale}
          suffix={suffix}
          activeSuffix={activeSuffix}
          messages={messages}
          isDemo={isDemo}
          showDesignLink={isPreview && isDemo}
        />
        {children}
        <SiteFooter locale={locale} messages={messages} isDemo={isDemo} />
      </body>
    </html>
  );
};
