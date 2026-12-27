'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { q, one } from '../db';
import { checkPassword, createSession, destroySession, hashPassword, rateLimit } from '../auth';
import { hashAvatar } from '@/components/FoodBuddy';

export type FormState = { error?: string; ok?: string } | undefined;

const RESERVED = new Set(['admin', 'mod', 'moderator', 'gul', 'gulskitchen', 'support', 'help', 'system', 'root', 'staff', 'official']);
const signupSchema = z.object({
  display_name: z.string().trim().min(1, 'Pick a display name.').max(40, 'Display names can be up to 40 characters.'),
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, 'Your @handle needs 3 to 20 letters, numbers or underscores.'),
  email: z.string().trim().toLowerCase().email('That email doesn\'t look right.').max(200),
  password: z.string().min(8, 'Passwords need at least 8 characters.').max(200),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  if (!(await rateLimit('signup', 8, 60 * 60 * 1000))) return { error: 'Too many sign-ups from here. Try again later.' };
  if (form.get('website')) return { error: 'Something went wrong.' }; // honeypot for bots
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { display_name, handle, email, password } = parsed.data;
  if (RESERVED.has(handle)) return { error: 'That @handle is reserved. Try another one.' };
  if (await one('SELECT 1 FROM users WHERE lower(handle)=$1', [handle])) return { error: 'That @handle is taken. Try another one.' };
  if (await one('SELECT 1 FROM users WHERE lower(email)=$1', [email])) return { error: 'An account with that email already exists. Try logging in.' };
  const hash = await hashPassword(password);
  const row = await one<{ id: string }>(
    `INSERT INTO users (handle, display_name, email, password_hash, avatar) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [handle, display_name, email, hash, JSON.stringify({ ...hashAvatar(handle), blush: true })],
  );
  await createSession(row!.id);
  redirect('/settings?welcome=1');
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!(await rateLimit('login', 12, 15 * 60 * 1000))) return { error: 'Too many tries. Take a breather and try again in a few minutes.' };
  const who = String(form.get('who') || '').trim().toLowerCase().replace(/^@/, '');
  const password = String(form.get('password') || '');
  const user = await one<{ id: string; password_hash: string | null }>(
    `SELECT id, password_hash FROM users WHERE (lower(email)=$1 OR lower(handle)=$1) AND role <> 'system'`, [who]);
  if (!user?.password_hash || !(await checkPassword(password, user.password_hash))) return { error: 'That email/handle and password don\'t match.' };
  await createSession(user.id);
  const next = String(form.get('next') || '/');
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/');
}

export async function logout() {
  await destroySession();
  redirect('/');
}

export async function cleanupSessions() {
  await q('DELETE FROM sessions WHERE expires_at < now()');
}
