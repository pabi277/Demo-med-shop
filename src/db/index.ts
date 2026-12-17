import { drizzle } from 'drizzle-orm/d1';
import { schema } from './schema';

export function getDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

export type AppDb = ReturnType<typeof getDb>;

/**
 * Inspects an error and its nested `cause` chain (Drizzle wraps D1 errors in
 * `DrizzleQueryError` with the SQLite message inside `cause`).
 */
export function getErrorChainMessage(err: unknown): string {
  const parts: string[] = [];
  let cur: unknown = err;
  let depth = 0;
  while (cur && depth < 5) {
    if (cur instanceof Error) {
      parts.push(cur.message);
      cur = cur.cause;
    } else if (typeof cur === 'object' && 'message' in cur) {
      parts.push(String((cur as { message: unknown }).message));
      cur = 'cause' in cur ? (cur as { cause: unknown }).cause : undefined;
    } else {
      parts.push(String(cur));
      break;
    }
    depth++;
  }
  return parts.join(' | ');
}

export function isUniqueConstraintError(err: unknown): boolean {
  return /UNIQUE constraint failed/i.test(getErrorChainMessage(err));
}
