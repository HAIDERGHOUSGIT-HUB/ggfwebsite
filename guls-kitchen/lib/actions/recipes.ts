'use server';
import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { q, one } from '../db';
import { activeUser, lite } from '../guard';
import { currentUser, isMod } from '../auth';
import { checkAchievements, markActive } from '../progress';
import { slugify } from '../util';
import { checkComment } from '../moderation';

export type RecipeFormState = { error?: string; earned?: ReturnType<typeof lite>; slug?: string } | undefined;

const lines = (s: string) => s.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
const schema = z.object({
  title: z.string().trim().min(3, 'Give your recipe a name (3+ characters).').max(80),
  section: z.enum(['fitness', 'sweet', 'lunch', 'appetizers', 'drinks'], { message: 'Pick a section.' }),
  description: z.string().trim().max(300, 'Keep the description under 300 characters.'),
  emoji: z.string().trim().min(1).max(16),
  color: z.enum(['pink', 'mint', 'butter', 'peach', 'sky', 'lilac']),
  minutes: z.coerce.number().int().min(1).max(2880),
  serves: z.coerce.number().int().min(1).max(100),
  level: z.enum(['Easy', 'Medium', 'Hard']),
  ingredients: z.string().transform(lines).pipe(z.array(z.string().max(200)).min(1, 'Add at least one ingredient.').max(60)),
  steps: z.string().transform(lines).pipe(z.array(z.string().max(1000)).min(1, 'Add at least one step.').max(40)),
  source_url: z.string().trim().max(500).optional().refine((v) => !v || /^https?:\/\//.test(v), 'Links need to start with http:// or https://'),
});

const IMAGE_TYPES: Record<string, (b: Buffer) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/webp': (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
};

export async function saveRecipe(_: RecipeFormState, form: FormData): Promise<RecipeFormState> {
  const g = await activeUser();
  if ('error' in g) return { error: g.error };
  const editingId = String(form.get('id') || '') || null;
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  // Run the same spam checks on the text people will read (title + description).
  const spam = await checkComment(g.user.id, `${d.title}\n${d.description}`.slice(0, 1000));
  if (!spam.ok && !['empty', 'duplicate', 'flood'].includes(spam.reason)) return { error: spam.message };

  let existing: { id: string; author_id: string; slug: string; image_id: string | null } | null = null;
  if (editingId) {
    existing = await one('SELECT id, author_id, slug, image_id FROM recipes WHERE id=$1', [editingId]);
    if (!existing) return { error: 'That recipe is gone.' };
    if (existing.author_id !== g.user.id && !isMod(g.user)) return { error: 'You can only edit your own recipes.' };
  } else {
    const recent = await one<{ n: number }>(`SELECT count(*)::int n FROM recipes WHERE author_id=$1 AND created_at > now() - interval '1 hour'`, [g.user.id]);
    if ((recent?.n ?? 0) >= 10) return { error: 'That\'s a lot of recipes in an hour! Take a little break and post more later.' };
  }

  let imageId = existing?.image_id ?? null;
  const file = form.get('photo');
  if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
    if (file.size > 3.5 * 1024 * 1024) return { error: 'Photos can be up to 3.5 MB.' };
    const buf = Buffer.from(await file.arrayBuffer());
    const mime = Object.keys(IMAGE_TYPES).find((m) => IMAGE_TYPES[m](buf));
    if (!mime) return { error: 'Photos need to be JPG, PNG or WebP.' };
    const img = await one<{ id: string }>('INSERT INTO images (user_id, mime, data) VALUES ($1,$2,$3) RETURNING id', [g.user.id, mime, buf]);
    imageId = img!.id;
  }
  if (form.get('remove_photo') === 'on') imageId = null;

  const values = [d.title, d.section, d.description, d.emoji, d.color, d.minutes, d.serves, d.level,
    JSON.stringify(d.ingredients), JSON.stringify(d.steps), d.source_url || null, imageId];
  let slug: string;
  if (existing) {
    slug = existing.slug;
    await q(`UPDATE recipes SET title=$1, section=$2, description=$3, emoji=$4, color=$5, minutes=$6, serves=$7, level=$8,
             ingredients=$9, steps=$10, source_url=$11, source_name=CASE WHEN $11::text IS NULL THEN NULL ELSE source_name END,
             image_id=$12, updated_at=now() WHERE id=$13`, [...values, existing.id]);
  } else {
    slug = `${slugify(d.title)}-${crypto.randomBytes(3).toString('hex')}`;
    await q(`INSERT INTO recipes (title, section, description, emoji, color, minutes, serves, level, ingredients, steps, source_url, image_id, slug, author_id, comments_enabled)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`, [...values, slug, g.user.id, form.get('comments') !== 'off']);
  }
  await markActive(g.user.id);
  const earned = lite(await checkAchievements(g.user.id));
  revalidatePath('/');
  revalidatePath(`/recipe/${slug}`);
  return { slug, earned };
}

export async function deleteRecipe(form: FormData) {
  const me = await currentUser();
  const id = String(form.get('id') || '');
  if (!me) redirect('/login');
  const r = await one<{ author_id: string; image_id: string | null }>('SELECT author_id, image_id FROM recipes WHERE id=$1', [id]);
  if (r && (r.author_id === me.id || isMod(me))) {
    await q('DELETE FROM recipes WHERE id=$1', [id]);
    if (r.image_id) await q('DELETE FROM images WHERE id=$1', [r.image_id]);
  }
  revalidatePath('/');
  redirect(`/u/${me.handle}`);
}
