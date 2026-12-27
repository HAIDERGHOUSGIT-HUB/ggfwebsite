import 'server-only';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';

declare global { var __gkPool: Pool | undefined; }

function makePool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const local = /localhost|127\.0\.0\.1|@db[:/]/.test(url);
  const ssl = process.env.DATABASE_SSL === 'false' || local ? false : { rejectUnauthorized: false };
  return new Pool({ connectionString: url, ssl, max: Number(process.env.DATABASE_POOL_MAX || 5) });
}

export const pool: Pool = globalThis.__gkPool ?? (globalThis.__gkPool = makePool());

export async function q<T extends QueryResultRow = any>(text: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool.query<T>(text, params as any[]);
  return res.rows;
}
export async function one<T extends QueryResultRow = any>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}
export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const out = await fn(c);
    await c.query('COMMIT');
    return out;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}
