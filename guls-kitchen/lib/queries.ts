import 'server-only';
import { q, one } from './db';

export type RecipeRow = {
  id: string; slug: string; title: string; description: string; emoji: string; color: string; section: string;
  minutes: number; serves: number; level: string; rating_count: number; rating_sum: number; image_id: string | null;
  is_seed: boolean; created_at: string; comments_enabled: boolean; hidden: boolean;
  author_id: string; author_handle: string; author_name: string; author_avatar: any; author_role: string;
  comment_count?: number;
};

const SELECT = `
  SELECT r.id, r.slug, r.title, r.description, r.emoji, r.color, r.section, r.minutes, r.serves, r.level,
         r.rating_count, r.rating_sum, r.image_id, r.is_seed, r.created_at, r.comments_enabled, r.hidden, r.author_id,
         u.handle AS author_handle, u.display_name AS author_name, u.avatar AS author_avatar, u.role AS author_role,
         (SELECT count(*) FROM comments c WHERE c.recipe_id=r.id AND NOT c.hidden)::int AS comment_count
    FROM recipes r JOIN users u ON u.id = r.author_id`;

export type Sort = 'top' | 'new' | 'popular' | 'quick';
const ORDER: Record<Sort, string> = {
  // Bayesian-ish score so one 5-star rating doesn't beat fifty 4.8s
  top: `((r.rating_sum + 3.5 * 3) / (r.rating_count + 3)) DESC, r.rating_count DESC, r.created_at DESC`,
  new: `r.created_at DESC`,
  popular: `(r.rating_count + (SELECT count(*) FROM tried t WHERE t.recipe_id=r.id) * 2 + (SELECT count(*) FROM saves s WHERE s.recipe_id=r.id)) DESC, r.created_at DESC`,
  quick: `r.minutes ASC, r.created_at DESC`,
};

export async function listRecipes(opts: { section?: string; search?: string; sort?: Sort; limit?: number; offset?: number; authorId?: string; community?: boolean; savedBy?: string }) {
  const where = ['NOT r.hidden'];
  const params: unknown[] = [];
  if (opts.section && opts.section !== 'all') { params.push(opts.section); where.push(`r.section = $${params.length}`); }
  if (opts.search) {
    params.push(`%${opts.search.replace(/[%_]/g, '')}%`);
    where.push(`(r.title ILIKE $${params.length} OR r.description ILIKE $${params.length} OR r.ingredients::text ILIKE $${params.length})`);
  }
  if (opts.authorId) { params.push(opts.authorId); where.push(`r.author_id = $${params.length}`); }
  if (opts.community) where.push('NOT r.is_seed');
  if (opts.savedBy) { params.push(opts.savedBy); where.push(`EXISTS (SELECT 1 FROM saves sv WHERE sv.recipe_id=r.id AND sv.user_id=$${params.length})`); }
  params.push(opts.limit ?? 24, opts.offset ?? 0);
  const sql = `${SELECT} WHERE ${where.join(' AND ')} ORDER BY ${ORDER[opts.sort ?? 'new']} LIMIT $${params.length - 1} OFFSET $${params.length}`;
  return q<RecipeRow>(sql, params);
}

export async function countRecipes(section?: string, search?: string) {
  const params: unknown[] = [];
  const where = ['NOT hidden'];
  if (section && section !== 'all') { params.push(section); where.push(`section=$${params.length}`); }
  if (search) { params.push(`%${search.replace(/[%_]/g, '')}%`); where.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length} OR ingredients::text ILIKE $${params.length})`); }
  const r = await one<{ n: number }>(`SELECT count(*)::int n FROM recipes WHERE ${where.join(' AND ')}`, params);
  return r?.n ?? 0;
}

export async function getRecipe(slug: string) {
  return one<RecipeRow & { ingredients: string[]; steps: string[]; source_name: string | null; source_url: string | null }>(
    `${SELECT.replace('r.author_id,', 'r.author_id, r.ingredients, r.steps, r.source_name, r.source_url,')} WHERE r.slug=$1`, [slug]);
}

export async function sectionCounts() {
  const rows = await q<{ section: string; n: number }>(`SELECT section, count(*)::int n FROM recipes WHERE NOT hidden GROUP BY section`);
  return Object.fromEntries(rows.map((r) => [r.section, r.n])) as Record<string, number>;
}

export async function siteStats() {
  return one<{ members: number; recipes: number; ratings: number; comments: number }>(
    `SELECT (SELECT count(*) FROM users WHERE role<>'system')::int members, (SELECT count(*) FROM recipes WHERE NOT hidden)::int recipes,
            (SELECT count(*) FROM ratings)::int ratings, (SELECT count(*) FROM comments WHERE NOT hidden)::int comments`);
}
