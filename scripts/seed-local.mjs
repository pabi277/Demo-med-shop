import { createServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const isReset = process.argv.includes('--reset');

async function main() {
  const proxy = await getPlatformProxy({ persist: true });
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const seedMod = await vite.ssrLoadModule('/src/db/seed.ts');
    const db = proxy.env.DB;
    if (!db) {
      throw new Error('D1 binding "DB" not found in wrangler.jsonc');
    }

    const result = isReset
      ? await seedMod.resetDemoData(db)
      : await seedMod.seedDemoData(db);

    console.log(JSON.stringify(result, null, 2));
  } finally {
    await vite.close();
    await proxy.dispose();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
