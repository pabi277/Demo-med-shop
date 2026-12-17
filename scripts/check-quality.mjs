import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { createServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const ROOT = process.cwd();
const TMP_DIR = path.join(ROOT, 'tmp-html-check');
const PAGE_BUDGET_BYTES = 150 * 1024;
const ROUTES = [
  {
    route: '/en/',
    outFile: 'en/index.html',
    fontFiles: [
      'plus-jakarta-sans-latin-variable.woff2',
      'noto-sans-bengali-variable.woff2',
    ],
  },
  {
    route: '/bn/',
    outFile: 'bn/index.html',
    fontFiles: ['noto-sans-bengali-variable.woff2'],
  },
  {
    route: '/en/demo-tokens',
    outFile: 'en/demo-tokens/index.html',
    fontFiles: [
      'plus-jakarta-sans-latin-variable.woff2',
      'noto-sans-bengali-variable.woff2',
    ],
  },
  {
    route: '/bn/demo-tokens',
    outFile: 'bn/demo-tokens/index.html',
    fontFiles: ['noto-sans-bengali-variable.woff2'],
  },
];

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
    ...walkFiles(path.join(ROOT, '.github')),
    path.join(ROOT, 'wrangler.jsonc'),
    path.join(ROOT, 'package.json'),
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
    await seedDemoData(proxy.env.DB, new Date('2026-12-17T06:00:00.000Z'));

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
      const htmlBytes = Buffer.byteLength(body, 'utf8');
      const htmlTransferBytes = brotliCompressSync(Buffer.from(body)).byteLength;
      // Cloudflare serves text assets with Brotli when supported. WOFF2 is
      // already compressed; count every locale font the page can request.
      const fontBytes = fonts.reduce((total, font) => total + font.bytes, 0);
      const fontDescription = fonts
        .map(({ file, bytes }) => `${file} ${(bytes / 1024).toFixed(1)} KiB`)
        .join(' + ');
      const totalBytes = htmlTransferBytes + cssTransferBytes + fontBytes;
      if (totalBytes > PAGE_BUDGET_BYTES) {
        throw new Error(
          `Page transfer budget exceeded for ${route}: Brotli HTML ${(htmlTransferBytes / 1024).toFixed(1)} KB + Brotli CSS ${(cssTransferBytes / 1024).toFixed(1)} KB + fonts ${fontDescription} = ${(totalBytes / 1024).toFixed(1)} KB > 150 KB`,
        );
      }
      console.log(
        `✓ Rendered ${route} — Brotli HTML ${(htmlTransferBytes / 1024).toFixed(1)} KB (raw ${(htmlBytes / 1024).toFixed(1)} KB) + Brotli CSS ${(cssTransferBytes / 1024).toFixed(1)} KB (raw ${(cssBytes / 1024).toFixed(1)} KB) + fonts ${fontDescription} = ${(totalBytes / 1024).toFixed(1)} KB transferred (budget 150 KB)`,
      );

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
