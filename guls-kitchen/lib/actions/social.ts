'use server';
import { revalidatePath } from 'next/cache';
import { q, one, tx } from '../db';
import { activeUser, lite, type Result } from '../guard';
import { currentUser, isMod } from '../auth';
import { checkAchievements, markActive } from '../progress';
import { checkComment, LIMITS } from '../moderation';

async function after(userId: string, alsoUser?: string | null) {
  await markActive(userId);
  const mine = await checkAchievements(userId);
  if (alsoUser && alsoUser !== userId) await checkAchievements(alsoUser); // e.g. the recipe author gains fame badges
  return lite(mine);
}

export async function rateRecipe(recipeId: string, stars: number, localHour?: number): Promise<Result<{ stars: number; avg: number; count: number }>> {
  const g = await activeUser();
  if ('error' in g) return { ok: false, error: g.error };
  const n = Math.round(Number(stars));
  if (!(n >= 1 && n <= 5)) return { ok: false, error: 'Ratings go from 1 to 5 stars.' };
  const recipe = await one<{ author_id: string; slug: string }>('SELECT author_id, slug FROM recipes WHERE id=$1 AND NOT hidden', [recipeId]);
  if (!recipe) return { ok: false, error: 'That recipe is gone.' };
  if (recipe.author_id === g.user.id) return { ok: false, error: 'No rating your own recipe, chef! 😉' };
  const res = await tx(async (c) => {
    const prev = await c.query('SELECT stars FROM ratings WHERE user_id=$1 AND recipe_id=$2 FOR UPDATE', [g.user.id, recipeId]);
    if (prev.rowCount) {
      await c.query('UPDATE ratings SET stars=$3, updated_at=now() WHERE user_id=$1 AND recipe_id=$2', [g.user.id, recipeId, n]);
      await c.query('UPDATE recipes SET rating_sum = rating_sum + $2 WHERE id=$1', [recipeId, n - prev.rows[0].stars]);
    } else {
      await c.query('INSERT INTO ratings (user_id, recipe_id, stars) VALUES ($1,$2,$3)', [g.user.id, recipeId, n]);
      await c.query('UPDATE recipes SET rating_sum = rating_sum + $2, rating_count = rating_count + 1 WHERE id=$1', [recipeId, n]);
    }
    const r = await c.query('SELECT rating_sum, rating_count FROM recipes WHERE id=$1', [recipeId]);
    return r.rows[0];
  });
  if (typeof localHour === 'number' && localHour >= 0 && localHour < 4)
    await q(`INSERT INTO flags (user_id, flag) VALUES ($1,'night-owl') ON CONFLICT DO NOTHING`, [g.user.id]);
  const earned = await after(g.user.id, recipe.author_id);
  revalidatePath(`/recipe/${recipe.slug}`);
  return { ok: true, stars: n, avg: res.rating_count ? res.rating_sum / res.rating_count : 0, count: res.rating_count, earned };
}

async function toggle(table: 'tried' | 'saves', recipeId: string): Promise<Result<{ on: boolean; count: number }>> {
  const g = await activeUser();
  if ('error' in g) return { ok: false, error: g.error };
  const del = await q(`DELETE FROM ${table} WHERE user_id=$1 AND recipe_id=$2 RETURNING 1`, [g.user.id, recipeId]);
  if (!del.length) await q(`INSERT INTO ${table} (user_id, recipe_id) SELECT $1, id FROM recipes WHERE id=$2 ON CONFLICT DO NOTHING`, [g.user.id, recipeId]);
  const c = await one<{ n: number }>(`SELECT count(*)::int n FROM ${table} WHERE recipe_id=$1`, [recipeId]);
  const earned = del.length ? [] : await after(g.user.id);
  return { ok: true, on: !del.length, count: c?.n ?? 0, earned };
}
export async function toggleTried(recipeId: string) { return toggle('tried', recipeId); }
export async function toggleSave(recipeId: string) { return toggle('saves', recipeId); }

export async function addComment(recipeId: string, body: string): Promise<Result<{ id: string }>> {
  const g = await activeUser();
  if ('error' in g) return { ok: false, error: g.error };
  const recipe = await one<{ slug: string; comments_enabled: boolean; author_id: string }>(
    'SELECT slug, comments_enabled, author_id FROM recipes WHERE id=$1 AND NOT hidden', [recipeId]);
  if (!recipe) return { ok: false, error: 'That recipe is gone.' };
  if (!recipe.comments_enabled) return { ok: false, error: 'The chef turned comments off for this recipe.' };
  const verdict = await checkComment(g.user.id, body);
  if (!verdict.ok) return { ok: false, error: verdict.message };
  const row = await one<{ id: string }>('INSERT INTO comments (recipe_id, user_id, body) VALUES ($1,$2,$3) RETURNING id', [recipeId, g.user.id, body.trim()]);
  const earned = await after(g.user.id);
  revalidatePath(`/recipe/${recipe.slug}`);
  return { ok: true, id: row!.id, earned };
}

export async function heartComment(commentId: string): Promise<Result<{ on: boolean; count: number }>> {
  const g = await activeUser();
  if ('error' in g) return { ok: false, error: g.error };
  const c = await one<{ user_id: string }>('SELECT user_id FROM comments WHERE id=$1', [commentId]);
  if (!c) return { ok: false, error: 'That comment is gone.' };
  if (c.user_id === g.user.id) return { ok: false, error: 'Hearting your own comment? Cute, but no. 💕' };
  const del = await q('DELETE FROM comment_hearts WHERE user_id=$1 AND comment_id=$2 RETURNING 1', [g.user.id, commentId]);
  if (!del.length) await q('INSERT INTO comment_hearts (user_id, comment_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [g.user.id, commentId]);
  const n = await one<{ n: number }>('SELECT count(*)::int n FROM comment_hearts WHERE comment_id=$1', [commentId]);
  if (!del.length) await checkAchievements(c.user_id);
  return { ok: true, on: !del.length, count: n?.n ?? 0 };
}

export async function reportComment(commentId: string, reason: string): Promise<Result> {
  const me = await currentUser();
  if (!me) return { ok: false, error: 'Please log in to report.' };
  await q(`INSERT INTO reports (comment_id, reporter_id, reason) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [commentId, me.id, String(reason || '').slice(0, 200)]);
  const n = await one<{ n: number }>('SELECT count(*)::int n FROM reports WHERE comment_id=$1 AND NOT resolved', [commentId]);
  if ((n?.n ?? 0) >= LIMITS.reportsToHide) await q('UPDATE comments SET hidden=true WHERE id=$1', [commentId]);
  return { ok: true };
}

export async function deleteComment(commentId: string): Promise<Result> {
  const me = await currentUser();
  if (!me) return { ok: false, error: 'Please log in.' };
  const c = await one<{ user_id: string; slug: string; author_id: string }>(
    'SELECT c.user_id, r.slug, r.author_id FROM comments c JOIN recipes r ON r.id=c.recipe_id WHERE c.id=$1', [commentId]);
  if (!c) return { ok: false, error: 'Already gone.' };
  if (c.user_id !== me.id && c.author_id !== me.id && !isMod(me)) return { ok: false, error: 'You can only delete your own comments.' };
  await q('DELETE FROM comments WHERE id=$1', [commentId]);
  revalidatePath(`/recipe/${c.slug}`);
  return { ok: true };
}

export async function setCommentsEnabled(recipeId: string, on: boolean): Promise<Result<{ on: boolean }>> {
  const me = await currentUser();
  if (!me) return { ok: false, error: 'Please log in.' };
  const r = await one<{ author_id: string; slug: string }>('SELECT author_id, slug FROM recipes WHERE id=$1', [recipeId]);
  if (!r) return { ok: false, error: 'That recipe is gone.' };
  if (r.author_id !== me.id && !isMod(me)) return { ok: false, error: 'Only the chef can change this.' };
  await q('UPDATE recipes SET comments_enabled=$2 WHERE id=$1', [recipeId, !!on]);
  revalidatePath(`/recipe/${r.slug}`);
  return { ok: true, on: !!on };
}
