'use server';
import { revalidatePath } from 'next/cache';
import { q, one } from '../db';
import { currentUser, isMod } from '../auth';
import { banUser, liftBan } from '../moderation';

async function mod() {
  const me = await currentUser();
  if (!isMod(me)) throw new Error('Moderators only');
  return me!;
}

export async function modBan(form: FormData) {
  const me = await mod();
  const handle = String(form.get('handle') || '').replace(/^@/, '');
  const hours = Math.min(24 * 365, Math.max(1, Number(form.get('hours') || 24)));
  const reason = String(form.get('reason') || 'Breaking the kitchen rules').slice(0, 200);
  const u = await one<{ id: string; role: string }>('SELECT id, role FROM users WHERE lower(handle)=lower($1)', [handle]);
  if (u && u.role === 'user') await banUser(u.id, reason, hours, me.id);
  revalidatePath('/mod');
}
export async function modUnban(form: FormData) {
  await mod();
  await liftBan(String(form.get('user_id')));
  revalidatePath('/mod');
}
export async function modComment(form: FormData) {
  await mod();
  const id = String(form.get('id'));
  const action = String(form.get('action'));
  if (action === 'delete') await q('DELETE FROM comments WHERE id=$1', [id]);
  if (action === 'restore') {
    await q('UPDATE comments SET hidden=false WHERE id=$1', [id]);
    await q('UPDATE reports SET resolved=true WHERE comment_id=$1', [id]);
  }
  if (action === 'hide') await q('UPDATE comments SET hidden=true WHERE id=$1', [id]);
  if (action === 'dismiss') await q('UPDATE reports SET resolved=true WHERE comment_id=$1', [id]);
  revalidatePath('/mod');
}
export async function modSetRole(form: FormData) {
  const me = await mod();
  if (me.role !== 'admin') throw new Error('Admins only');
  const role = String(form.get('role'));
  if (!['user', 'mod'].includes(role)) return;
  await q(`UPDATE users SET role=$2 WHERE lower(handle)=lower($1) AND role IN ('user','mod')`, [String(form.get('handle')).replace(/^@/, ''), role]);
  revalidatePath('/mod');
}
export async function modHideRecipe(form: FormData) {
  await mod();
  await q('UPDATE recipes SET hidden = NOT hidden WHERE id=$1', [String(form.get('id'))]);
  revalidatePath('/mod');
}
