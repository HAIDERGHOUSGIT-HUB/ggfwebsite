import 'server-only';
import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import bcrypt from 'bcryptjs';
import { one, q } from './db';

const COOKIE = 'gk_session';
const SESSION_DAYS = 30;

export type User = {
  id: string; member_no: string; handle: string; display_name: string; email: string | null;
  bio: string; avatar: any; pinned_badges: string[]; role: 'user' | 'mod' | 'admin' | 'system';
  banned_until: string | null; ban_reason: string | null; created_at: string;
};

const sha = (t: string) => crypto.createHash('sha256').update(t).digest('hex');

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  await q('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1,$2,$3)', [sha(token), userId, expires]);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/', expires,
    secure: (process.env.SITE_URL || '').startsWith('https://'),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await q('DELETE FROM sessions WHERE token_hash=$1', [sha(token)]);
  jar.delete(COOKIE);
}

/** The signed-in member for this request, or null. Cached per request. */
export const currentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  return one<User>(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash=$1 AND s.expires_at > now()`, [sha(token)],
  );
});

export const isBanned = (u: User | null) => !!u?.banned_until && new Date(u.banned_until) > new Date();
export const isMod = (u: User | null) => u?.role === 'mod' || u?.role === 'admin';

/** Very small in-memory rate limiter (per server instance). */
const buckets = new Map<string, { n: number; reset: number }>();
export async function rateLimit(key: string, max: number, windowMs: number) {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || h.get('x-real-ip') || 'local').split(',')[0].trim();
  const k = `${key}:${ip}`;
  const now = Date.now();
  const b = buckets.get(k);
  if (!b || b.reset < now) { buckets.set(k, { n: 1, reset: now + windowMs }); return true; }
  b.n += 1;
  return b.n <= max;
}
