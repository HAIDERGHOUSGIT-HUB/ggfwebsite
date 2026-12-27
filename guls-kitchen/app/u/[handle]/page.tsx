import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { currentUser, isMod } from '@/lib/auth';
import { profileProgress } from '@/lib/progress';
import { ACHIEVEMENTS, byCode } from '@/lib/achievements';
import { listRecipes } from '@/lib/queries';
import { memberId } from '@/lib/util';
import { FoodBuddy } from '@/components/FoodBuddy';
import { RecipeCard } from '@/components/RecipeCard';
import { Badge } from '@/components/Badge';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  return { title: `@${(await params).handle}` };
}

export default async function Profile({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { handle } = await params;
  const { tab = 'recipes' } = await searchParams;
  const u = await one<any>('SELECT * FROM users WHERE lower(handle)=lower($1)', [handle]);
  if (!u) notFound();
  const me = await currentUser();
  const self = me?.id === u.id;
  const [{ stats, earned, level }, recipes, saved] = await Promise.all([
    profileProgress(u.id),
    listRecipes({ authorId: u.id, sort: 'new', limit: 60 }),
    self && tab === 'saved' ? listRecipes({ savedBy: u.id, sort: 'new', limit: 200 }) : Promise.resolve([]),
  ]);
  const savedCards = saved;
  const earnedSet = new Map(earned.map((e) => [e.code, e.earned_at]));
  const pins = (u.pinned_badges as string[]).map((c) => byCode.get(c)).filter(Boolean);
  const showPins = pins.length ? pins : earned.slice(0, 3).map((e) => byCode.get(e.code)).filter(Boolean);
  const system = u.role === 'system';

  return (
    <div className="wrap">
      <section className="profile-top sticker reveal">
        <div className="avatar-big"><FoodBuddy avatar={u.avatar} seed={u.handle} size={128} title={`${u.display_name}'s food buddy`} /></div>
        <div>
          <div className="row" style={{ gap: 10 }}>
            <h1>{u.display_name}</h1>
            {u.role === 'admin' || u.role === 'mod' ? <span className="lvl" style={{ background: 'var(--c-mint)', fontSize: 13 }}>{u.role === 'admin' ? 'Admin' : 'Moderator'}</span> : null}
          </div>
          <div className="row" style={{ marginTop: 8, gap: 8 }}>
            <span className="muted" style={{ fontWeight: 800 }}>@{u.handle}</span>
            {!system ? <span className="idchip" title="Your member ID">{memberId(u.member_no)}</span> : <span className="idchip">House kitchen</span>}
            <span className="tiny muted">Joined {new Date(u.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
          </div>
          {u.bio ? <p style={{ marginTop: 12, fontSize: 17, maxWidth: '40rem', whiteSpace: 'pre-wrap' }}>{u.bio}</p> : self ? <p className="muted" style={{ marginTop: 12 }}>No bio yet. <Link href="/settings">Write one</Link> to earn the Glow-Up badge 🎀</p> : null}
          {!system ? (
            <div className="level">
              <div className="row" style={{ gap: 8 }}>
                <b style={{ fontFamily: 'var(--display)', fontSize: 18 }}>{level.icon} Level {level.level} · {level.title}</b>
                <span className="tiny muted" style={{ fontWeight: 800 }}>{level.xp} XP{level.next ? ` · ${level.next.xp - level.xp} XP to ${level.next.title}` : ' · max level!'}</span>
              </div>
              <div className="bar" role="progressbar" aria-valuenow={level.pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(4, level.pct)}%` }} /></div>
            </div>
          ) : null}
          {showPins.length ? (
            <div className="pins" style={{ marginTop: 14 }}>
              {showPins.map((a) => <span key={a!.code} className={`pin t${a!.tier}`} title={a!.name}>{a!.icon}</span>)}
            </div>
          ) : null}
          <div className="row" style={{ marginTop: 16 }}>
            {self ? <Link href="/settings" className="btn btn-sm">Edit profile</Link> : null}
            {self ? <Link href="/new" className="btn btn-pink btn-sm">Post a recipe</Link> : null}
            {isMod(me) && !self && !system ? <Link href={`/mod?handle=${u.handle}`} className="btn btn-sm">Moderate</Link> : null}
          </div>
        </div>
      </section>

      {!system ? (
        <div className="statrow">
          {[['Recipes', stats.recipes], ['Ratings', stats.ratings], ['Cooked', stats.tried], ['Comments', stats.comments], ['Badges', earned.length]].map(([l, v]) => (
            <div key={l as string} className="stat"><b>{v as number}</b><span>{l}</span></div>
          ))}
        </div>
      ) : null}

      <div className="filters" style={{ marginTop: 30 }}>
        <Link href={`/u/${u.handle}`} className={`pill${tab === 'recipes' ? ' on' : ''}`}>🍳 Recipes ({recipes.length})</Link>
        {!system ? <Link href={`/u/${u.handle}?tab=badges`} className={`pill${tab === 'badges' ? ' on' : ''}`}>🏅 Badges ({earned.length}/{ACHIEVEMENTS.length})</Link> : null}
        {self ? <Link href={`/u/${u.handle}?tab=saved`} className={`pill${tab === 'saved' ? ' on' : ''}`}>🔖 Saved</Link> : null}
      </div>

      {tab === 'badges' ? (
        <div className="badges">
          {[...ACHIEVEMENTS].sort((a, b) => Number(earnedSet.has(b.code)) - Number(earnedSet.has(a.code))).map((a) => (
            <Badge key={a.code} a={a} earned={earnedSet.has(a.code)} when={earnedSet.get(a.code)} value={self ? stats[a.stat] : undefined} />
          ))}
        </div>
      ) : tab === 'saved' && self ? (
        savedCards.length ? <div className="grid">{savedCards.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
          : <div className="empty sticker"><span className="em">🔖</span><p className="muted">Nothing saved yet. Tap Save on any recipe to build your cookbook.</p></div>
      ) : recipes.length ? (
        <div className="grid">{recipes.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
      ) : (
        <div className="empty sticker"><span className="em">🍳</span><p className="muted">{self ? 'You haven’t shared a recipe yet.' : 'No recipes yet.'}</p>{self ? <Link href="/new" className="btn btn-pink">Share your first</Link> : null}</div>
      )}
    </div>
  );
}
