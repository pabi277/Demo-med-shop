import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { getPlatformProxy } from 'wrangler';

const ROOT = process.cwd();
const DRIZZLE_DIR = path.join(ROOT, 'drizzle');
const OUT_DIR = path.join(ROOT, 'scripts', 'd1-console');
const SCHEMA_OUT = path.join(OUT_DIR, '01-schema.sql');
const SEED_OUT = path.join(OUT_DIR, '02-seed.sql');
const FIXED_SEED_DATE = new Date('2026-12-18T00:00:00.000Z');

// Parent-first order satisfying all foreign key constraints
const SEED_TABLES = [
  'users',
  'specializations',
  'doctors',
  'doctor_weekly_schedules',
  'doctor_schedule_overrides',
  'services',
  'family_members',
  'appointments',
  'daily_token_counters',
  'payments',
  'notifications',
  'contact_inquiries',
  'consent_logs',
  'audit_logs',
  'site_settings',
];

function sqlLiteral(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (typeof val === 'boolean') return val ? '1' : '0';
  return `'${String(val).replaceAll("'", "''")}'`;
}

function buildConsoleSchemaSql() {
  const files = fs
    .readdirSync(DRIZZLE_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const statements = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(DRIZZLE_DIR, file), 'utf8');
    for (const part of raw.split('--> statement-breakpoint')) {
      const cleaned = part
        .split('\n')
        .filter((line) => !line.trimStart().startsWith('--'))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/;+$/, '');
      if (!cleaned) continue;

      const idempotent = cleaned
        .replace(/^CREATE TABLE (?!IF NOT EXISTS )/i, 'CREATE TABLE IF NOT EXISTS ')
        .replace(
          /^CREATE UNIQUE INDEX (?!IF NOT EXISTS )/i,
          'CREATE UNIQUE INDEX IF NOT EXISTS ',
        )
        .replace(/^CREATE INDEX (?!IF NOT EXISTS )/i, 'CREATE INDEX IF NOT EXISTS ');
      statements.push(`${idempotent};`);
    }
  }

  const out = `${statements.join('\n')}\n`;
  if (out.includes('--')) {
    throw new Error('01-schema.sql still contains "--" (unsafe for flattened D1 Console paste)');
  }
  return out;
}

async function buildConsoleSeedSql(d1) {
  const lines = [];
  for (const table of SEED_TABLES) {
    const res = await d1.prepare(`SELECT * FROM "${table}"`).all();
    for (const row of res.results) {
      const cols = Object.keys(row);
      const colList = cols.map((c) => `"${c}"`).join(', ');
      const valList = cols.map((c) => sqlLiteral(row[c])).join(', ');
      lines.push(`INSERT OR IGNORE INTO "${table}" (${colList}) VALUES (${valList});`);
    }
  }

  const out = `${lines.join('\n')}\n`;
  if (out.includes('--')) {
    throw new Error('02-seed.sql contains "--" (unsafe for flattened D1 Console paste)');
  }
  return out;
}

async function main() {
  const tmpDir = path.join(ROOT, 'tmp-html-check', 'console-sql');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const schemaSql = buildConsoleSchemaSql();

  const proxy = await getPlatformProxy({ persist: { path: tmpDir } });
  const vite = await createServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const db = proxy.env.DB;
    // Verify flattened (single-line, zero newlines) schema SQL works and is idempotent
    const flattenedSchema = schemaSql.replace(/\n+/g, ' ');
    await db.exec(flattenedSchema);
    await db.exec(flattenedSchema);

    const tablesRow = await db
      .prepare(
        `SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'd1_%' AND name NOT LIKE '_cf_%'`,
      )
      .first();
    if (Number(tablesRow?.count) !== 16) {
      throw new Error(`Expected 16 tables after flattened schema paste, got ${tablesRow?.count}`);
    }

    const idxRow = await db
      .prepare(
        `SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'idx_appointments_active_slot'`,
      )
      .first();
    if (!idxRow?.sql?.includes('WHERE')) {
      throw new Error('Missing partial unique index idx_appointments_active_slot');
    }

    // Seed using the canonical TypeScript helper, then dump as INSERT OR IGNORE SQL
    const { seedDemoData, getDemoCounts } = await vite.ssrLoadModule('/src/db/seed.ts');
    await seedDemoData(db, FIXED_SEED_DATE);
    const seedSql = await buildConsoleSeedSql(db);

    // Re-test both flattened files on a brand-new database (twice for idempotency)
    const verifyDir = path.join(ROOT, 'tmp-html-check', 'console-sql-verify');
    fs.rmSync(verifyDir, { recursive: true, force: true });
    const verifyProxy = await getPlatformProxy({ persist: { path: verifyDir } });
    try {
      const vdb = verifyProxy.env.DB;
      await vdb.exec(flattenedSchema);
      const flattenedSeed = seedSql.replace(/\n+/g, ' ');
      await vdb.exec(flattenedSeed);
      await vdb.exec(flattenedSeed);
      const counts = await getDemoCounts(vdb);
      if (
        Number(counts.users) !== 10 ||
        Number(counts.specializations) !== 6 ||
        Number(counts.doctors) !== 6 ||
        Number(counts.services) !== 8 ||
        Number(counts.appointments) !== 8
      ) {
        throw new Error(`Unexpected counts after flattened seed paste: ${JSON.stringify(counts)}`);
      }
      console.log('✓ Verified flattened single-line paste (idempotent ×2):', counts);
    } finally {
      await verifyProxy.dispose();
    }

    fs.writeFileSync(SCHEMA_OUT, schemaSql, 'utf8');
    fs.writeFileSync(SEED_OUT, seedSql, 'utf8');
    console.log(
      `✓ Wrote ${path.relative(ROOT, SCHEMA_OUT)} (${Buffer.byteLength(schemaSql)} bytes, ${schemaSql.trim().split('\n').length} statements)`,
    );
    console.log(
      `✓ Wrote ${path.relative(ROOT, SEED_OUT)} (${Buffer.byteLength(seedSql)} bytes, ${seedSql.trim().split('\n').length} statements)`,
    );
  } finally {
    await vite.close();
    await proxy.dispose();
    fs.rmSync(path.join(ROOT, 'tmp-html-check'), { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
