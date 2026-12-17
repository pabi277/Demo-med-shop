import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONT_DIR = path.join(ROOT, 'public', 'assets', 'fonts');

const assets = [
  {
    packageName: '@fontsource-variable/plus-jakarta-sans',
    packagePath: 'files/plus-jakarta-sans-latin-wght-normal.woff2',
    outputName: 'plus-jakarta-sans-latin-variable.woff2',
    licenseName: 'plus-jakarta-sans-OFL.txt',
  },
  {
    packageName: '@fontsource-variable/noto-sans-bengali',
    packagePath: 'files/noto-sans-bengali-bengali-wght-normal.woff2',
    outputName: 'noto-sans-bengali-variable.woff2',
    licenseName: 'noto-sans-bengali-OFL.txt',
  },
];

fs.mkdirSync(FONT_DIR, { recursive: true });

for (const asset of assets) {
  const packageDir = path.join(ROOT, 'node_modules', asset.packageName);
  const fontSource = path.join(packageDir, asset.packagePath);
  const licenseSource = path.join(packageDir, 'LICENSE');
  if (!fs.existsSync(fontSource) || !fs.existsSync(licenseSource)) {
    throw new Error(`Missing pinned font package asset: ${asset.packageName}`);
  }
  fs.copyFileSync(fontSource, path.join(FONT_DIR, asset.outputName));
  fs.copyFileSync(licenseSource, path.join(FONT_DIR, asset.licenseName));
}

console.log(`Copied ${assets.length} self-hosted variable fonts and their OFL notices.`);
