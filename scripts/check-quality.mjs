import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { createServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const ROOT = process.cwd();
const TMP_DIR = path.join(ROOT, 'tmp-html-check');
const PAGE_BUDGET_BYTES = 150 * 1024;
const EN_FONTS = [
  'plus-jakarta-sans-latin-variable.woff2',
  'noto-sans-bengali-variable.woff2',
];
const BN_FONTS = ['noto-sans-bengali-variable.woff2'];

const PUBLIC_PAGES = [
  { suffix: '', outDir: '', label: 'home' },
  { suffix: '/about', outDir: 'about', label: 'about' },
  { suffix: '/services', outDir: 'services', label: 'services' },
  { suffix: '/pharmacy', outDir: 'pharmacy', label: 'pharmacy' },
  { suffix: '/faq', outDir: 'faq', label: 'faq' },
  { suffix: '/contact', outDir: 'contact', label: 'contact' },
];

const ROUTES = [];
for (const locale of ['en', 'bn']) {
  const fonts = locale === 'en' ? EN_FONTS : BN_FONTS;
  for (const page of PUBLIC_PAGES) {
    const route = page.suffix ? `/${locale}${page.suffix}` : `/${locale}/`;
    const outFile = page.outDir
      ? `${locale}/${page.outDir}/index.html`
      : `${locale}/index.html`;
    ROUTES.push({ route, outFile, fontFiles: fonts, label: `${locale}-${page.label}` });
  }
}
ROUTES.push(
  { route: '/en/demo-tokens', outFile: 'en/demo-tokens/index.html', fontFiles: EN_FONTS, previewOnly: true },
  { route: '/bn/demo-tokens', outFile: 'bn/demo-tokens/index.html', fontFiles: BN_FONTS, previewOnly: true },
);

const FONT_DIR = path.join(ROOT, 'public', 'assets', 'fonts');
const SECRET_PATTERNS = [
  { name: 'GitHub PAT', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: 'GitHub fine-grained PAT', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Razorpay live key', re: /\brzp_live_[A-Za-z0-9]{10,}\b/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Cloudflare API token env leak', re: /CLOUDFLARE_API_TOKEN\s*=\s*["']?[A-Za-z0-9_-]{30,}/ },
  { name: 'SESSION_PEPPER literal leak', re: /SESSION_PEPPER\s*=\s*["']?(?!replace-with-)[A-Za-z0-9+/=_-]{24,}/ },
];

const APPROVED_HEX = new Set([
  '#0B2545', '#133C68', '#DBE7F2', '#EEF4FA',
  '#064E3B', '#0B6145', '#0E7A57', '#34D399', '#A7F3D0', '#D1FAE5', '#ECFDF5',
  '#FFFFFF', '#F6F9FC', '#475569', '#CBD5E1', '#64748B',
  '#92400E', '#FCD34D', '#FFFBEB', '#B91C1C', '#FEF2F2',
]);

function walkFiles(dir, ignoreDirs = new Set(['node_modules', '.git', '.wrangler', '.vite', 'dist', 'tmp-html-check'])) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, ignoreDirs));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function checkSecrets() {
  const targets = [
    ...walkFiles(path.join(ROOT, 'src')),
    ...walkFiles(path.join(ROOT, 'public')),
    ...walkFiles(path.join(ROOT, 'docs')),
    ...walkFiles(path.join(ROOT, 'scripts')),
    ...walkFiles(path.join(ROOT, 'test')),
    ...walkFiles(path.join(ROOT, '.github')),
    path.join(ROOT, 'wrangler.jsonc'),
    path.join(ROOT, 'package.json'),
    path.join(ROOT, 'site-prompt.md'),
    path.join(ROOT, 'site-rule.md'),
  ].filter((file) => fs.existsSync(file) && !file.endsWith('check-quality.mjs') && !file.endsWith('.woff2'));

  const hits = [];
  for (const file of targets) {
    const content = fs.readFileSync(file, 'utf8');
    for (const { name, re } of SECRET_PATTERNS) {
      if (re.test(content)) hits.push(`${path.relative(ROOT, file)}: matches ${name}`);
    }
  }
  if (hits.length > 0) throw new Error(`Secret scan failed:\n${hits.join('\n')}`);
  console.log(`✓ Secret scan passed (${targets.length} text files checked)`);
}

function checkFrozenPalette() {
  const sourceFiles = walkFiles(path.join(ROOT, 'src')).filter((file) =>
    /\.(?:tsx?|css)$/.test(file),
  );
  const disallowedColorClass = /\b(?:bg|text|border|ring|outline|divide)-(?:slate|gray|red|amber|emerald|blue|yellow|purple|orange|pink|indigo|violet)-\d{2,3}\b/g;
  const violations = [];

  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const colorClass of content.match(disallowedColorClass) ?? []) {
      violations.push(`${path.relative(ROOT, file)}: off-palette utility ${colorClass}`);
    }
    for (const hex of content.match(/#[0-9A-Fa-f]{6}\b/g) ?? []) {
      if (!APPROVED_HEX.has(hex.toUpperCase())) {
        violations.push(`${path.relative(ROOT, file)}: unapproved color ${hex}`);
      }
    }
  }

  if (violations.length > 0) throw new Error(`Frozen palette check failed:\n${violations.join('\n')}`);
  console.log(`✓ Frozen Navy / White / Green palette scan passed (${sourceFiles.length} source files)`);
}

function extractUrls(htmlText) {
  const urls = [];
  const re = /\b(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = re.exec(htmlText)) !== null) urls.push(match[1]);
  return urls;
}

async function applySqlMigrations(d1) {
  const drizzleDir = path.join(ROOT, 'drizzle');
  const files = fs.readdirSync(drizzleDir).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(drizzleDir, file), 'utf8');
    const statements = raw
      .split('--> statement-breakpoint')
      .map((statement) => statement.trim())
      .filter(Boolean);
    if (statements.length > 0) await d1.batch(statements.map((sql) => d1.prepare(sql)));
  }
}

function assertShellMetadata(body, route) {
  const locale = route.startsWith('/bn/') ? 'bn' : 'en';
  const langCount = (body.match(new RegExp(`<html lang="${locale}"`, 'g')) ?? []).length;
  if (langCount !== 1) throw new Error(`${route} is missing its single ${locale} document language`);
  for (const otherLocale of ['en', 'bn']) {
    if (!body.includes(`hreflang="${otherLocale}"`)) {
      throw new Error(`${route} is missing hreflang=${otherLocale}`);
    }
  }
  if (!body.includes('rel="canonical"')) throw new Error(`${route} is missing its canonical link`);
  if (!body.includes('rel="alternate" hreflang="x-default"')) {
    throw new Error(`${route} is missing its x-default alternate`);
  }
}

async function renderAndValidate() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const persistDir = path.join(TMP_DIR, 'wrangler-state');
  const proxy = await getPlatformProxy({ persist: { path: persistDir } });
  const previewEnv = { ...proxy.env, DEMO_MODE: 'true', ENVIRONMENT: 'preview' };
  const vite = await createServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  });

  const htmlFiles = [];
  try {
    await applySqlMigrations(proxy.env.DB);
    const { seedDemoData } = await vite.ssrLoadModule('/src/db/seed.ts');
    const { default: app } = await vite.ssrLoadModule('/src/index.tsx');
    await seedDemoData(proxy.env.DB);

    const cssPath = path.join(ROOT, 'public', 'assets', 'app.css');
    if (!fs.existsSync(cssPath)) throw new Error('Missing built CSS: run npm run build first');
    const cssContent = fs.readFileSync(cssPath);
    const cssBytes = cssContent.byteLength;
    const cssTransferBytes = brotliCompressSync(cssContent).byteLength;

    const checkedLinks = new Set();
    for (const { route, outFile, fontFiles } of ROUTES) {
      const response = await app.request(`https://example.test${route}`, undefined, previewEnv);
      if (response.status !== 200) {
        throw new Error(`Expected 200 for ${route}, got ${response.status}`);
      }

      const body = await response.text();
      assertShellMetadata(body, route);
      if (route.includes('demo-tokens')) {
        if (response.headers.get('x-robots-tag') !== 'noindex, nofollow') {
          throw new Error(`${route} is missing its noindex response header`);
        }
        if (!/name="robots" content="noindex, nofollow"/.test(body)) {
          throw new Error(`${route} is missing its noindex meta tag`);
        }
      }

      const dest = path.join(TMP_DIR, outFile);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, body, 'utf8');
      htmlFiles.push(dest);

      const fonts = fontFiles.map((fontFile) => {
        const fontPath = path.join(FONT_DIR, fontFile);
        if (!fs.existsSync(fontPath)) throw new Error(`Missing self-hosted font asset: ${fontFile}`);
        return { file: fontFile, bytes: fs.statSync(fontPath).size };
      });
      // Count same-origin script assets the page requests (e.g. /assets/site.js).
      const scriptSrcs = Array.from(body.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)).map((m) => m[1]);
      const scriptAssets = scriptSrcs.map((src) => {
        if (!src.startsWith('/assets/')) {
          throw new Error(`Third-party or non-asset script is not allowed in ${route}: ${src}`);
        }
        const assetPath = path.join(ROOT, 'public', src);
        if (!fs.existsSync(assetPath)) throw new Error(`Missing script asset in ${route}: ${src}`);
        const raw = fs.readFileSync(assetPath);
        return { src, bytes: brotliCompressSync(raw).byteLength };
      });
      const scriptBytes = scriptAssets.reduce((total, item) => total + item.bytes, 0);
      const scriptDescription = scriptAssets.length
        ? ` + Brotli JS ${(scriptBytes / 1024).toFixed(1)} KB (${scriptAssets.map((i) => i.src).join(', ')})`
        : '';

      const htmlBytes = Buffer.byteLength(body, 'utf8');
      const htmlTransferBytes = brotliCompressSync(Buffer.from(body)).byteLength;
      // Cloudflare serves text assets with Brotli when supported. WOFF2 is
      // already compressed; count every locale font the page can request.
      const fontBytes = fonts.reduce((total, font) => total + font.bytes, 0);
      const fontDescription = fonts
        .map(({ file, bytes }) => `${file} ${(bytes / 1024).toFixed(1)} KiB`)
        .join(' + ');
      const totalBytes = htmlTransferBytes + cssTransferBytes + scriptBytes + fontBytes;
      if (totalBytes > PAGE_BUDGET_BYTES) {
        throw new Error(
          `Page transfer budget exceeded for ${route}: Brotli HTML ${(htmlTransferBytes / 1024).toFixed(1)} KB + Brotli CSS ${(cssTransferBytes / 1024).toFixed(1)} KB${scriptDescription} + fonts ${fontDescription} = ${(totalBytes / 1024).toFixed(1)} KB > 150 KB`,
        );
      }
      console.log(
        `✓ Rendered ${route} — Brotli HTML ${(htmlTransferBytes / 1024).toFixed(1)} KB (raw ${(htmlBytes / 1024).toFixed(1)} KB) + Brotli CSS ${(cssTransferBytes / 1024).toFixed(1)} KB${scriptDescription} + fonts ${fontDescription} = ${(totalBytes / 1024).toFixed(1)} KB transferred (budget 150 KB)`,
      );

      // No third-party request before a visitor acts: only internal links, fonts
      // and the two alternate/canonical URLs may point anywhere, and nothing may
      // embed a third-party iframe/frame/img/script by default.
      const thirdPartyResources = [
        ...body.matchAll(/<(?:iframe|img|script)\b[^>]*\bsrc="(https?:\/\/[^"]+)"/gi),
        ...body.matchAll(
          /<link\b[^>]*\brel="(?:stylesheet|preload|icon|apple-touch-icon|manifest)"[^>]*\bhref="(https?:\/\/[^"]+)"/gi,
        ),
      ];
      if (thirdPartyResources.length > 0) {
        throw new Error(
          `${route} embeds a third-party resource in its initial HTML: ${thirdPartyResources.map((m) => m[1]).join(', ')}`,
        );
      }
      if (/<iframe\b/i.test(body) && !route.endsWith('/contact')) {
        throw new Error(`${route} unexpectedly contains an iframe`);
      }
      if (/<iframe\b/i.test(body) && route.endsWith('/contact')) {
        throw new Error(`${route} must not load a map iframe before the visitor clicks`);
      }
      if (/wa\.me|api\.whatsapp\.com|whatsapp:\/\//i.test(body)) {
        throw new Error(`${route} references a WhatsApp URL`);
      }

      for (const url of extractUrls(body)) {
        if (url.startsWith('http://')) {
          throw new Error(`Mixed-content http:// URL found in ${route}: ${url}`);
        }
        if (url.startsWith('#') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:')) {
          continue;
        }
        if (checkedLinks.has(url)) continue;
        checkedLinks.add(url);

        if (url.startsWith('/assets/') || url === '/robots.txt') {
          const assetPath = path.join(ROOT, 'public', url);
          if (!fs.existsSync(assetPath)) throw new Error(`Broken static asset in ${route}: ${url}`);
          continue;
        }
        const linkResponse = await app.request(`https://example.test${url}`, undefined, previewEnv);
        if (linkResponse.status >= 400) {
          throw new Error(`Broken internal link in ${route}: ${url} -> HTTP ${linkResponse.status}`);
        }
      }
    }

    // Phase 1 — page-specific content checks on the rendered snapshots.
    const snapshot = (locale, page) =>
      fs.readFileSync(
        path.join(TMP_DIR, page ? `${locale}/${page}/index.html` : `${locale}/index.html`),
        'utf8',
      );
    const enHome = snapshot('en', '');
    const bnHome = snapshot('bn', '');
    if (!enHome.includes('Dr. Arindam Sen') || !enHome.includes('₹400')) {
      throw new Error('Home page is missing a normalized sample doctor name or rupee fee');
    }
    if (enHome.includes('Dr. Dr.')) throw new Error('Home page renders a duplicated "Dr. Dr." title');
    if (!bnHome.includes('ডাঃ অরিন্দম সেন')) {
      throw new Error('Bengali home page is missing the localized sample doctor name');
    }
    // Queue teaser must be privacy-masked: token + initials only, never a full name.
    for (const secretName of ['Bimala Kar', 'Susmita Bose', 'Koushik Dutta', 'Pradip Bose', 'Ritumoni Pal']) {
      if (enHome.includes(secretName) || bnHome.includes(secretName)) {
        throw new Error(`Public home page leaks a full sample patient name: ${secretName}`);
      }
    }
    if (!enHome.includes('“KD”')) {
      throw new Error('Home queue teaser is missing masked initials for today’s sample queue');
    }

    const searchRes = await app.request('https://example.test/en/?q=sen', undefined, previewEnv);
    const searchBody = await searchRes.text();
    if (!searchBody.includes('Dr. Arindam Sen') || searchBody.includes('Dr. Maitreyee Das')) {
      throw new Error('Home quick search did not filter sample doctors by name');
    }
    if (!searchBody.includes('1 sample doctor matches your search.')) {
      throw new Error('Home quick search is missing its live results summary');
    }
    const chipRes = await app.request('https://example.test/bn/?specialty=ent', undefined, previewEnv);
    const chipBody = await chipRes.text();
    const chipResults = chipBody.slice(
      chipBody.indexOf('aria-labelledby="doctors-heading"'),
      chipBody.indexOf('aria-labelledby="highlights-heading"'),
    );
    if (!chipResults.includes('ডাঃ পৌলমী মুখার্জি') || chipResults.includes('ডাঃ অরিন্দম সেন')) {
      throw new Error('Home specialty chip did not filter sample doctors');
    }
    if ((chipResults.match(/<article\b/g) ?? []).length !== 1) {
      throw new Error('Home specialty chip should show exactly one matching sample doctor');
    }
    if (!chipBody.includes('aria-current="true"')) {
      throw new Error('Home specialty chip is missing its selected state');
    }
    const unknownChip = await app.request('https://example.test/en/?specialty=not-real', undefined, previewEnv);
    const unknownBody = await unknownChip.text();
    if (unknownBody.includes('No sample doctors match')) {
      throw new Error('An unknown specialty slug should be ignored rather than emptying the list');
    }

    const servicesBody = snapshot('en', 'services');
    if (!servicesBody.includes('General Physician OPD') || !servicesBody.includes('Basic Vitals &amp; Dressing Desk') && !servicesBody.includes('Basic Vitals & Dressing Desk')) {
      throw new Error('Services page is missing a primary or secondary sample service');
    }
    const pharmacyBody = snapshot('en', 'pharmacy');
    if (!/Coming Soon|coming soon/i.test(pharmacyBody) || /<form\b[^>]*<input\b[^>]*type="submit"/i.test(pharmacyBody)) {
      throw new Error('Pharmacy page must be an honest Coming Soon preview without a checkout form');
    }
    if (/<input\b/i.test(pharmacyBody)) {
      throw new Error('Pharmacy page must not contain purchase inputs');
    }
    const faqBody = snapshot('en', 'faq');
    const faqCount = (faqBody.match(/<details\b/g) ?? []).length;
    if (faqCount < 10) throw new Error(`FAQ page should render the full accordion, found ${faqCount}`);
    if (!faqBody.includes('<summary')) throw new Error('FAQ accordion is missing native summary controls');
    const aboutBody = snapshot('en', 'about');
    if (!aboutBody.includes('Sample Main Road') || !aboutBody.includes('Live now')) {
      throw new Error('About page is missing the labeled demo clinic info or live/planned block');
    }

    const contactBody = snapshot('en', 'contact');
    if (!contactBody.includes('action="/en/contact"') || !contactBody.includes('method="post"')) {
      throw new Error('Contact page is missing its POST form action');
    }
    const consentInput = contactBody.match(/<input\b[^>]*id="contact-consent"[^>]*>/)?.[0] ?? '';
    if (!consentInput || /\bchecked\b/i.test(consentInput)) {
      throw new Error('Contact consent checkbox must be rendered unticked');
    }
    if (!contactBody.includes('data-map-facade') || !/data-map-url="https:\/\/www\.google\.com\/maps\/embed\?/.test(contactBody)) {
      throw new Error('Contact page is missing the click-to-load map facade config');
    }
    if (/<iframe\b/i.test(contactBody)) throw new Error('Contact page must not embed a map before click');
    if (!contactBody.includes('src="/assets/site.js"')) {
      throw new Error('Contact page is missing its deferred map-facade script');
    }
    if (!/name="website"[^>]*tabindex="-1"/.test(contactBody)) {
      throw new Error('Contact form is missing its hidden honeypot field');
    }

    // Contact form server-side flow: invalid -> 422 (no insert), valid -> 303 + D1 rows.
    const countInquiries = async () =>
      Number((await proxy.env.DB.prepare('SELECT COUNT(*) AS n FROM contact_inquiries').first()).n);
    const countConsents = async () =>
      Number((await proxy.env.DB.prepare("SELECT COUNT(*) AS n FROM consent_logs WHERE form_type = 'contact'").first()).n);
    const beforeInquiries = await countInquiries();
    const beforeConsents = await countConsents();

    const postForm = (fields, locale = 'en') => {
      const form = new URLSearchParams();
      for (const [k, v] of Object.entries(fields)) form.set(k, v);
      return app.request(
        `https://example.test/${locale}/contact`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        },
        previewEnv,
      );
    };

    const invalidNoConsent = await postForm({
      name: 'Sample QA Visitor',
      mobile: '98765 43210',
      email: '',
      message: 'This is a QA sample message about the demo.',
      consent: '',
      website: '',
    });
    if (invalidNoConsent.status !== 422) {
      throw new Error(`Contact form without consent must return 422, got ${invalidNoConsent.status}`);
    }
    const invalidBody = await invalidNoConsent.text();
    if (!invalidBody.includes('Please tick the consent box')) {
      throw new Error('Contact form without consent is missing its inline consent error');
    }
    if ((await countInquiries()) !== beforeInquiries) {
      throw new Error('Contact form without consent must not persist an inquiry');
    }

    const honeypot = await postForm({
      name: 'Spam Bot',
      mobile: '9876543210',
      email: '',
      message: 'Spam message that should never be stored anywhere.',
      consent: 'on',
      website: 'http://spam.example',
    });
    if (honeypot.status !== 303) {
      throw new Error(`Honeypot submission should redirect silently, got ${honeypot.status}`);
    }
    if ((await countInquiries()) !== beforeInquiries) {
      throw new Error('Honeypot submission must not persist an inquiry');
    }

    const validSubmit = await postForm(
      {
        name: 'Sample QA Visitor',
        mobile: '98765 43210',
        email: 'qa@demo.invalid',
        message: 'This is a QA sample message about the demo.',
        consent: 'on',
        website: '',
      },
      'bn',
    );
    if (validSubmit.status !== 303) {
      throw new Error(`Valid contact submission must redirect with 303, got ${validSubmit.status}`);
    }
    const redirectLocation = validSubmit.headers.get('location') ?? '';
    const sentMatch = redirectLocation.match(/^\/bn\/contact\?sent=(\d+)#contact-form$/);
    if (!sentMatch) throw new Error(`Unexpected contact redirect location: ${redirectLocation}`);
    const afterInquiries = await countInquiries();
    const afterConsents = await countConsents();
    if (afterInquiries !== beforeInquiries + 1 || afterConsents !== beforeConsents + 1) {
      throw new Error('Valid contact submission did not persist exactly one inquiry + consent row');
    }
    const storedInquiry = await proxy.env.DB.prepare(
      'SELECT name, mobile, email, message, status FROM contact_inquiries WHERE id = ?',
    )
      .bind(Number(sentMatch[1]))
      .first();
    if (
      !storedInquiry ||
      storedInquiry.name !== 'Sample QA Visitor' ||
      storedInquiry.mobile !== '+919876543210' ||
      storedInquiry.email !== 'qa@demo.invalid' ||
      storedInquiry.status !== 'new'
    ) {
      throw new Error(`Stored contact inquiry is not normalized as expected: ${JSON.stringify(storedInquiry)}`);
    }
    const storedConsent = await proxy.env.DB.prepare(
      "SELECT subject_mobile, form_type, notice_version, locale, granted FROM consent_logs WHERE form_type = 'contact' ORDER BY id DESC LIMIT 1",
    ).first();
    if (
      !storedConsent ||
      storedConsent.subject_mobile !== '+919876543210' ||
      storedConsent.locale !== 'bn' ||
      Number(storedConsent.granted) !== 1
    ) {
      throw new Error(`Stored consent row is not as expected: ${JSON.stringify(storedConsent)}`);
    }
    const thankyou = await app.request(`https://example.test${redirectLocation}`, undefined, previewEnv);
    const thankyouBody = await thankyou.text();
    if (thankyou.status !== 200 || !thankyouBody.includes(`#${sentMatch[1]}`)) {
      throw new Error('Contact success state did not render the saved reference number');
    }

    const robotsPath = path.join(ROOT, 'public', 'robots.txt');
    const robots = fs.readFileSync(robotsPath, 'utf8');
    for (const route of ['/demo-tokens', '/en/demo-tokens', '/bn/demo-tokens']) {
      if (!robots.includes(`Disallow: ${route}`)) {
        throw new Error(`robots.txt must disallow the preview specimen route ${route}`);
      }
    }

    const hiddenWhenProduction = await app.request(
      'https://example.test/en/demo-tokens',
      undefined,
      { ...previewEnv, ENVIRONMENT: 'production' },
    );
    if (hiddenWhenProduction.status !== 404) {
      throw new Error(`The design specimen must be hidden in production, got ${hiddenWhenProduction.status}`);
    }
    const hiddenWhenDemoDisabled = await app.request(
      'https://example.test/bn/demo-tokens',
      undefined,
      { ...previewEnv, DEMO_MODE: 'false' },
    );
    if (hiddenWhenDemoDisabled.status !== 404) {
      throw new Error(`The design specimen must be hidden when DEMO_MODE is off, got ${hiddenWhenDemoDisabled.status}`);
    }

    const healthResponse = await app.request('https://example.test/api/health', undefined, previewEnv);
    const healthJson = await healthResponse.json();
    if (healthResponse.status !== 200 || !healthJson.ok) {
      throw new Error(`Health check failed: status=${healthResponse.status} body=${JSON.stringify(healthJson)}`);
    }
    console.log(`✓ Internal links, locale metadata, preview gates & mixed content passed (${checkedLinks.size} unique links)`);
  } finally {
    await vite.close();
    await proxy.dispose();
  }

  const htmlValidate = path.join(ROOT, 'node_modules', '.bin', 'html-validate');
  execFileSync(htmlValidate, ['--config', '.htmlvalidate.json', ...htmlFiles], { stdio: 'inherit' });
  console.log(`✓ html-validate passed (${htmlFiles.length} rendered EN/BN snapshots)`);
}

async function main() {
  try {
    checkSecrets();
    checkFrozenPalette();
    await renderAndValidate();
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
