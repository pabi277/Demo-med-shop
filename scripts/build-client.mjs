import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets');

/**
 * Builds the tiny progressive-enhancement script that ships as a static asset
 * (`public/assets/site.js`). It is plain vanilla TS compiled to one minified
 * IIFE with no runtime dependencies and is loaded only on pages that need it.
 */
async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await build({
    configFile: false,
    logLevel: 'warn',
    root: ROOT,
    publicDir: false,
    build: {
      outDir: OUT_DIR,
      emptyOutDir: false,
      copyPublicDir: false,
      minify: true,
      lib: {
        entry: path.join(ROOT, 'src', 'client', 'site.ts'),
        formats: ['iife'],
        name: 'BhuniaSite',
        fileName: () => 'site.js',
      },
    },
  });
  const outFile = path.join(OUT_DIR, 'site.js');
  const stat = fs.statSync(outFile);
  console.log(`Built client enhancement script: public/assets/site.js (${(stat.size / 1024).toFixed(1)} KiB)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
