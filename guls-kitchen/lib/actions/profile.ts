'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { q, one } from '../db';
import { currentUser, checkPassword, hashPassword } from '../auth';
import { checkAchievements } from '../progress';
import { lite } from '../guard';
import { BUDDY_OPTIONS } from '@/components/FoodBuddy';
import { checkComment } from '../moderation';

export type ProfileState = { error?: string; ok?: string; earned?: ReturnType<typeof lite> } | undefined;

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: 'Please log in.' };
  const p = z.object({
    display_name: z.string().trim().min(1, 'Pick a display name.').max(40),
    bio: z.string().trim().max(280, 'Bios can be up to 280 characters.'),
  }).safeParse({ display_name: form.get('display_name'), bio: form.get('bio') ?? '' });
  if (!p.success) return { error: p.error.issues[0].message };
  if (p.data.bio) {
    const v = await checkComment(me.id, p.data.bio);
    if (!v.ok && !['duplicate', 'flood'].includes(v.reason)) return { error: v.message };
  }
  const pick = (k: keyof typeof BUDDY_OPTIONS) => {
    const v = String(form.get(`av_${k}`) || '');
    return (BUDDY_OPTIONS[k] as string[]).includes(v) ? v : BUDDY_OPTIONS[k][0];
  };
  const avatar = { base: pick('base'), color: pick('color'), eyes: pick('eyes'), mouth: pick('mouth'), acc: pick('acc'), blush: form.get('av_blush') === 'on' };
  const owned = new Set((await q<{ code: string }>('SELECT code FROM user_achievements WHERE user_id=$1', [me.id])).map((r) => r.code));
  const pins = form.getAll('pins').map(String).filter((c) => owned.has(c)).slice(0, 3);
  await q('UPDATE users SET display_name=$2, bio=$3, avatar=$4, pinned_badges=$5 WHERE id=$1', [me.id, p.data.display_name, p.data.bio, JSON.stringify(avatar), pins]);
  const earned = lite(await checkAchievements(me.id));
  revalidatePath(`/u/${me.handle}`);
  return { ok: 'Saved! Looking cute. ✨', earned };
}

export async function changePassword(_: ProfileState, form: FormData): Promise<ProfileState> {
  const me = await currentUser();
  if (!me) return { error: 'Please log in.' };
  const cur = String(form.get('current') || '');
  const next = String(form.get('next') || '');
  if (next.length < 8) return { error: 'New passwords need at least 8 characters.' };
  const row = await one<{ password_hash: string }>('SELECT password_hash FROM users WHERE id=$1', [me.id]);
  if (!row?.password_hash || !(await checkPassword(cur, row.password_hash))) return { error: 'Your current password isn\'t right.' };
  await q('UPDATE users SET password_hash=$2 WHERE id=$1', [me.id, await hashPassword(next)]);
  await q('DELETE FROM sessions WHERE user_id=$1 AND created_at < now() - interval \'5 seconds\'', [me.id]);
  return { ok: 'Password changed. Other devices have been signed out.' };
}
