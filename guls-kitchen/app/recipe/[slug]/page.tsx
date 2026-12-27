import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getRecipe, listRecipes } from '@/lib/queries';
import { currentUser, isBanned, isMod } from '@/lib/auth';
import { q, one } from '@/lib/db';
import { sectionByKey } from '@/lib/sections';
import { avg, formatMinutes, timeAgo } from '@/lib/util';
import { levelFor } from '@/lib/achievements';
import { Cover, RecipeCard } from '@/components/RecipeCard';
import { Stars } from '@/components/Stars';
import { FoodBuddy } from '@/components/FoodBuddy';
import { RecipeActions } from '@/components/RecipeActions';
import { Comments, type CommentView } from '@/components/Comments';
import { deleteRecipe } from '@/lib/actions/recipes';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await getRecipe((await params).slug);
  return r ? { title: r.title, description: r.description } : { title: 'Recipe not found' };
}

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [r, me] = await Promise.all([getRecipe(slug), currentUser()]);
  if (!r || (r.hidden && !isMod(me) && me?.id !== r.author_id)) notFound();
  const s = sectionByKey(r.section);
  const own = me?.id === r.author_id;

  const [mine, counts, comments, more] = await Promise.all([
    me ? one<{ stars: number | null; tried: boolean; saved: boolean }>(
      `SELECT (SELECT stars FROM ratings WHERE user_id=$1 AND recipe_id=$2) stars,
              EXISTS(SELECT 1 FROM tried WHERE user_id=$1 AND recipe_id=$2) tried,
              EXISTS(SELECT 1 FROM saves WHERE user_id=$1 AND recipe_id=$2) saved`, [me.id, r.id]) : null,
    one<{ tried: number }>('SELECT count(*)::int tried FROM tried WHERE recipe_id=$1', [r.id]),
    q<any>(`SELECT c.id, c.body, c.created_at, c.user_id, u.handle, u.display_name, u.avatar, u.role,
              (SELECT count(*) FROM comment_hearts h WHERE h.comment_id=c.id)::int hearts,
              EXISTS(SELECT 1 FROM comment_hearts h WHERE h.comment_id=c.id AND h.user_id=$2) hearted,
              ((SELECT count(*) FROM ratings WHERE user_id=u.id)*5 + (SELECT count(*) FROM comments WHERE user_id=u.id)*3
                + (SELECT count(*) FROM tried WHERE user_id=u.id)*10 + (SELECT count(*) FROM recipes WHERE author_id=u.id)*25)::int xp
             FROM comments c JOIN users u ON u.id=c.user_id
            WHERE c.recipe_id=$1 AND NOT c.hidden ORDER BY c.created_at ASC LIMIT 300`, [r.id, me?.id ?? '00000000-0000-0000-0000-000000000000']),
    listRecipes({ section: r.section, sort: 'top', limit: 5 }),
  ]);
  const views: CommentView[] = comments.map((c) => ({
    id: c.id, body: c.body, created: c.created_at, ago: timeAgo(c.created_at), handle: c.handle, name: c.display_name,
    avatar: c.avatar, userId: c.user_id, hearts: c.hearts, hearted: c.hearted, role: c.role,
    level: `${levelFor(c.xp).icon} Lv ${levelFor(c.xp).level}`,
  }));

  return (
    <div className="wrap">
      {r.hidden ? <div className="banner error">This recipe is hidden by a moderator.</div> : null}
      <div className="recipe-top">
        <div className="reveal"><Cover r={r} big /></div>
        <div className="reveal" style={{ animationDelay: '.1s' }}>
          <Link href={`/explore/${r.section}`} className="pill" style={{ fontSize: 13.5 }}>{s?.emoji} {s?.name}</Link>
          <h1>{r.title}</h1>
          <Stars value={avg(r.rating_sum, r.rating_count)} count={r.rating_count} size={18} />
          {r.description ? <p className="muted" style={{ fontSize: 18, marginTop: 12 }}>{r.description}</p> : null}
          <div className="facts">
            <div className="fact sticker bg-mint"><b>{formatMinutes(r.minutes)}</b><span>Time</span></div>
            <div className="fact sticker bg-butter"><b>{r.serves}</b><span>Serves</span></div>
            <div className="fact sticker bg-pink"><b>{r.level}</b><span>Level</span></div>
          </div>
          <div className="row" style={{ marginBottom: 16 }}>
            <Link href={`/u/${r.author_handle}`} className="by" style={{ textDecoration: 'none' }}>
              <FoodBuddy avatar={r.author_avatar} seed={r.author_handle} size={40} />
              <span>by <b style={{ color: 'var(--ink)' }}>{r.author_name}</b> · {timeAgo(r.created_at)}</span>
            </Link>
            {own || isMod(me) ? (
              <>
                <span className="spacer" />
                <Link href={`/recipe/${r.slug}/edit`} className="btn btn-sm">Edit</Link>
                <form action={deleteRecipe}><input type="hidden" name="id" value={r.id} /><button className="btn btn-sm">Delete</button></form>
              </>
            ) : null}
          </div>
          <RecipeActions recipeId={r.id} signedIn={!!me} own={own} myStars={mine?.stars ?? 0} tried={!!mine?.tried} saved={!!mine?.saved}
            triedCount={counts?.tried ?? 0} avg={avg(r.rating_sum, r.rating_count)} count={r.rating_count} />
        </div>
      </div>

      <div className="recipe-body">
        <section className="panel sticker bg-butter" aria-labelledby="ing-h">
          <h2 id="ing-h">Ingredients</h2>
          <ul className="ing">
            {r.ingredients.map((i, n) => <li key={n}><label><input type="checkbox" /><span>{i}</span></label></li>)}
          </ul>
          <p className="tiny muted" style={{ marginTop: 10 }}>Tick things off as you go ✓</p>
        </section>
        <div className="stack" style={{ gap: 28 }}>
          <section className="panel sticker" aria-labelledby="steps-h">
            <h2 id="steps-h">Method</h2>
            <ol className="steps">{r.steps.map((st, n) => <li key={n}><span>{st}</span></li>)}</ol>
            {r.source_url ? (
              <p className="source">
                {r.is_seed ? <>💡 This is Gul's Kitchen's own write-up, inspired by the version at </> : <>🔗 Original recipe: </>}
                <a href={r.source_url} target="_blank" rel="noopener noreferrer nofollow">{r.source_name || new URL(r.source_url).hostname}</a>.
                {r.is_seed ? ' Visit it for their exact amounts and photos.' : ''}
              </p>
            ) : null}
          </section>
          <Comments recipeId={r.id} enabled={r.comments_enabled} canToggle={own || isMod(me)} authorId={r.author_id}
            me={me ? { id: me.id, mod: isMod(me), banned: isBanned(me) } : null} initial={views} />
        </div>
      </div>

      <section className="section" style={{ paddingTop: 10 }}>
        <h2 style={{ fontSize: 34, marginBottom: 18 }}>More {s?.name.toLowerCase()} to try</h2>
        <div className="grid">{more.filter((x) => x.id !== r.id).slice(0, 4).map((x) => <RecipeCard key={x.id} r={x} />)}</div>
      </section>
    </div>
  );
}
