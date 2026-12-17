import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const ROOT = process.cwd();
const TMP_DIR = path.join(ROOT, 'tmp-html-check');
const PAGE_BUDGET_BYTES = 150 * 1024;
const ROUTES = [
  { route: '/en/', outFile: 'en/index.html' },
  { route: '/bn/', outFile: 'bn/index.html' },
];

const SECRET_PATTERNS = [
  { name: 'GitHub PAT', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: 'GitHub fine-grained PAT', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Razorpay live key', re: /\brzp_live_[A-Za-z0-9]{10,}\b/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Cloudflare API token env leak', re: /CLOUDFLARE_API_TOKEN\s*=\s*["']?[A-Za-z0-9_-]{30,}/ },
  { name: 'SESSION_PEPPER literal leak', re: /SESSION_PEPPER\s*=\s*["']?(?!replace-with-)[A-Za-z0-9+/=_-]{24,}/ },
];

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
  ].filter((f) => fs.existsSync(f) && !f.endsWith('check-quality.mjs'));

  const hits = [];
  for (const file of targets) {
    const content = fs.readFileSync(file, 'utf8');
    for (const { name, re } of SECRET_PATTERNS) {
      if (re.test(content)) {
        hits.push(`${path.relative(ROOT, file)}: matches ${name}`);
      }
    }
  }
  if (hits.length > 0) {
    throw new Error(`Secret scan failed:\n${hits.join('\n')}`);
  }
  console.log(`✓ Secret scan passed (${targets.length} files checked)`);
}

function extractUrls(htmlText) {
  const urls = [];
  const re = /\b(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = re.exec(htmlText)) !== null) {
    urls.push(m[1]);
  }
  return urls;
}

async function applySqlMigrations(d1) {
  const drizzleDir = path.join(ROOT, 'drizzle');
  const files = fs
    .readdirSync(drizzleDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(drizzleDir, file), 'utf8');
    const statements = raw
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean);
    if (statements.length > 0) {
      await d1.batch(statements.map((sqlText) => d1.prepare(sqlText)));
    }
  }
}

async function renderAndValidate() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const persistDir = path.join(TMP_DIR, 'wrangler-state');
  const proxy = await getPlatformProxy({ persist: { path: persistDir } });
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
    if (!fs.existsSync(cssPath)) {
      throw new Error('Missing built CSS: public/assets/app.css (run npm run build first)');
    }
    const cssBytes = fs.statSync(cssPath).size;

    const checkedLinks = new Set();
    for (const { route, outFile } of ROUTES) {
      const res = await app.request(`http://example.test${route}`, undefined, proxy.env);
      if (res.status !== 200) {
        throw new Error(`Expected 200 for ${route}, got ${res.status}`);
      }
      const body = await res.text();
      const dest = path.join(TMP_DIR, outFile);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, body, 'utf8');
      htmlFiles.push(dest);

      const htmlBytes = Buffer.byteLength(body, 'utf8');
      const totalBytes = htmlBytes + cssBytes;
      if (totalBytes > PAGE_BUDGET_BYTES) {
        throw new Error(`Page budget exceeded for ${route}: ${totalBytes} > ${PAGE_BUDGET_BYTES}`);
      }
      console.log(
        `✓ Rendered ${route} — HTML ${(htmlBytes / 1024).toFixed(1)} KB + CSS ${(cssBytes / 1024).toFixed(1)} KB = ${(totalBytes / 1024).toFixed(1)} KB (budget 150 KB)`,
      );

      // Mixed-content check & internal link check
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
          const assetFile = path.join(ROOT, 'public', url);
          if (!fs.existsSync(assetFile)) {
            throw new Error(`Broken static asset link in ${route}: ${url}`);
          }
          continue;
        }
        const linkRes = await app.request(`http://example.test${url}`, undefined, proxy.env);
        if (linkRes.status >= 400) {
          throw new Error(`Broken internal link in ${route}: ${url} -> HTTP ${linkRes.status}`);
        }
      }
    }

    // Verify /api/health returns 200 JSON with ok: true
    const healthRes = await app.request('http://example.test/api/health', undefined, proxy.env);
    const healthJson = await healthRes.json();
    if (healthRes.status !== 200 || !healthJson.ok) {
      throw new Error(`Health check failed: status=${healthRes.status} body=${JSON.stringify(healthJson)}`);
    }
    console.log(`✓ Internal link & mixed-content checks passed (${checkedLinks.size} unique links)`);
  } finally {
    await vite.close();
    await proxy.dispose();
  }

  // Run html-validate
  const hvBin = path.join(ROOT, 'node_modules', '.bin', 'html-validate');
  execFileSync(hvBin, ['--config', '.htmlvalidate.json', ...htmlFiles], {
    stdio: 'inherit',
  });
  console.log(`✓ html-validate passed (${htmlFiles.length} HTML snapshots)`);
}

async function main() {
  try {
    checkSecrets();
    await renderAndValidate();
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
