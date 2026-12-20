import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chromium, { inflate, setupLambdaEnvironment } from '@sparticuz/chromium';
import { createServer as createViteServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP_DIR = path.join(ROOT, 'tmp-a11y-site');
const BASE_URL = 'http://127.0.0.1:4173';
const PUBLIC_PAGES = [
  { suffix: '', output: 'index.html' },
  { suffix: 'about', output: 'about/index.html' },
  { suffix: 'services', output: 'services/index.html' },
  { suffix: 'pharmacy', output: 'pharmacy/index.html' },
  { suffix: 'faq', output: 'faq/index.html' },
  { suffix: 'contact', output: 'contact/index.html' },
];
const ROUTES = [
  ...['en', 'bn'].flatMap((locale) =>
    PUBLIC_PAGES.map(({ suffix, output }) => ({
      route: suffix ? `/${locale}/${suffix}` : `/${locale}/`,
      output: suffix ? `${locale}/${suffix}/${output}` : `${locale}/${output}`,
    })),
  ),
  { route: '/en/demo-tokens', output: 'en/demo-tokens/index.html' },
  { route: '/bn/demo-tokens', output: 'bn/demo-tokens/index.html' },
];
const AXE_BIN = path.join(ROOT, 'node_modules', '@axe-core', 'cli', 'dist', 'src', 'bin', 'cli.js');
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

async function applySqlMigrations(d1) {
  const drizzleDir = path.join(ROOT, 'drizzle');
  const files = fs.readdirSync(drizzleDir).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(drizzleDir, file), 'utf8');
    const statements = sql
      .split('--> statement-breakpoint')
      .map((statement) => statement.trim())
      .filter(Boolean);
    if (statements.length > 0) await d1.batch(statements.map((statement) => d1.prepare(statement)));
  }
}

async function renderPreviewPages() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const proxy = await getPlatformProxy({ persist: { path: path.join(TMP_DIR, 'wrangler-state') } });
  const vite = await createViteServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    await applySqlMigrations(proxy.env.DB);
    const { seedDemoData } = await vite.ssrLoadModule('/src/db/seed.ts');
    const { default: app } = await vite.ssrLoadModule('/src/index.tsx');
    // Seed anchored to today (IST) so the homepage queue teaser renders its populated state under axe.
    await seedDemoData(proxy.env.DB);
    const previewEnv = { ...proxy.env, DEMO_MODE: 'true', ENVIRONMENT: 'preview' };

    for (const { route, output } of ROUTES) {
      const response = await app.request(`https://example.test${route}`, undefined, previewEnv);
      if (response.status !== 200) {
        throw new Error(`Expected ${route} to render for the accessibility audit, got ${response.status}`);
      }
      if (route.includes('demo-tokens') && response.headers.get('x-robots-tag') !== 'noindex, nofollow') {
        throw new Error(`${route} is missing the required noindex response header`);
      }
      const destination = path.join(TMP_DIR, output);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, await response.text(), 'utf8');
    }
  } finally {
    await vite.close();
    await proxy.dispose();
  }
}

function serveAuditPages() {
  const routeFiles = new Map(
    ROUTES.map(({ route, output }) => [route, path.join(TMP_DIR, output)]),
  );

  return http.createServer((request, response) => {
    const pathname = new URL(request.url ?? '/', BASE_URL).pathname;
    const htmlFile = routeFiles.get(pathname);
    if (htmlFile) {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        ...(pathname.includes('demo-tokens') ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
      });
      response.end(fs.readFileSync(htmlFile));
      return;
    }

    if (pathname.startsWith('/assets/')) {
      const assetFile = path.resolve(ROOT, 'public', `.${pathname}`);
      const publicRoot = path.resolve(ROOT, 'public') + path.sep;
      if (!assetFile.startsWith(publicRoot) || !fs.existsSync(assetFile)) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, {
        'Content-Type': MIME_TYPES[path.extname(assetFile)] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=0, must-revalidate',
      });
      response.end(fs.readFileSync(assetFile));
      return;
    }

    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  });
}

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(4173, '127.0.0.1', resolve);
  });
}

async function verifyPreviewRoutes() {
  for (const { route } of ROUTES) {
    const response = await fetch(`${BASE_URL}${route}`, { signal: AbortSignal.timeout(5_000) });
    if (response.status !== 200) {
      throw new Error(`Expected ${route} to return 200 before axe, got ${response.status}`);
    }
    if (route.includes('demo-tokens') && response.headers.get('x-robots-tag') !== 'noindex, nofollow') {
      throw new Error(`${route} is missing the required X-Robots-Tag header`);
    }
  }
}

function readBinaryVersion(binaryPath) {
  const result = spawnSync(binaryPath, ['--version'], { encoding: 'utf8', env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${binaryPath} --version failed: ${(result.stderr || result.stdout).trim()}`);
  }
  return `${result.stdout}${result.stderr}`.trim();
}

function getChromeDriverPath() {
  if (process.env.CHROMEDRIVER_PATH) return path.resolve(process.env.CHROMEDRIVER_PATH);

  const python = process.env.PYTHON ?? 'python3';
  const result = spawnSync(
    python,
    ['-c', 'from chromedriver_py import binary_path; print(binary_path)'],
    { encoding: 'utf8', env: process.env },
  );
  if (result.error || result.status !== 0) {
    throw new Error(
      `Could not locate the pinned ChromeDriver. Install it with: ${python} -m pip install --require-hashes --only-binary=:all: -r requirements-a11y.txt\n${result.stderr ?? result.error?.message ?? ''}`,
    );
  }
  return result.stdout.trim();
}

async function prepareBrowser() {
  const chromiumDir = path.join(ROOT, 'node_modules', '@sparticuz', 'chromium');
  const al2023Archive = path.join(chromiumDir, 'bin', 'al2023.tar.br');
  if (!fs.existsSync(al2023Archive)) {
    throw new Error('Missing the pinned @sparticuz/chromium package. Run npm ci first.');
  }

  // This bundled library set lets the pinned headless Chromium run on the
  // sandbox and Ubuntu CI images without fetching OS packages at runtime.
  const extractedLibs = await inflate(al2023Archive);
  setupLambdaEnvironment(path.join(extractedLibs, 'lib'));
  const chromePath = await chromium.executablePath();
  const chromedriverPath = getChromeDriverPath();

  for (const [label, binaryPath] of [
    ['Chromium', chromePath],
    ['ChromeDriver', chromedriverPath],
  ]) {
    if (!fs.existsSync(binaryPath)) throw new Error(`${label} binary is missing: ${binaryPath}`);
  }

  const chromiumVersion = readBinaryVersion(chromePath);
  const chromedriverVersion = readBinaryVersion(chromedriverPath);
  const browserMajor = chromiumVersion.match(/\b(\d+)\./)?.[1];
  const driverMajor = chromedriverVersion.match(/\b(\d+)\./)?.[1];
  if (!browserMajor || browserMajor !== driverMajor) {
    throw new Error(
      `Chromium and ChromeDriver major versions must match; got ${chromiumVersion} and ${chromedriverVersion}`,
    );
  }
  console.log(`✓ Accessibility browser ready: ${chromiumVersion}; ${chromedriverVersion}`);
  return { chromePath, chromedriverPath };
}

function runAxe(urls, chromePath, chromedriverPath) {
  const args = [
    AXE_BIN,
    ...urls,
    '--tags',
    'wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa',
    '--chrome-options=--no-sandbox,--disable-dev-shm-usage,--no-zygote',
    '--chrome-path',
    chromePath,
    '--chromedriver-path',
    chromedriverPath,
    '--exit',
  ];

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: ROOT,
      stdio: 'inherit',
      env: process.env,
    });
    child.once('error', reject);
    child.once('close', (code, signal) => resolve({ code, signal }));
  });
}

async function main() {
  if (!fs.existsSync(AXE_BIN)) throw new Error('Missing pinned @axe-core/cli binary. Run npm ci first.');
  for (const asset of [
    'public/assets/app.css',
    'public/assets/fonts/plus-jakarta-sans-latin-variable.woff2',
    'public/assets/fonts/noto-sans-bengali-variable.woff2',
  ]) {
    if (!fs.existsSync(path.join(ROOT, asset))) throw new Error(`Missing built asset: ${asset}`);
  }

  const { chromePath, chromedriverPath } = await prepareBrowser();
  let server;
  try {
    await renderPreviewPages();
    server = serveAuditPages();
    await listen(server);
    await verifyPreviewRoutes();

    const urls = ROUTES.map(({ route }) => `${BASE_URL}${route}`);
    const axe = await runAxe(urls, chromePath, chromedriverPath);
    if (axe.code !== 0) {
      throw new Error(`@axe-core/cli failed with ${axe.signal ? `signal ${axe.signal}` : `status ${axe.code ?? 'unknown'}`}`);
    }
    console.log(`✓ @axe-core/cli passed on all ${ROUTES.length} EN/BN routes with zero reported violations.`);
  } finally {
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
