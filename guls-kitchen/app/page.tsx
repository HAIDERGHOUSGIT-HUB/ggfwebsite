import Link from 'next/link';
import { listRecipes, sectionCounts, siteStats } from '@/lib/queries';
import { SECTIONS } from '@/lib/sections';
import { RecipeCard } from '@/components/RecipeCard';
import { HeroMascot } from '@/components/HeroMascot';
import { FoodBuddy } from '@/components/FoodBuddy';
import { Arrow, Squiggle } from '@/components/Icons';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [me, counts, stats, fresh, community, top, members] = await Promise.all([
    currentUser(), sectionCounts(), siteStats(),
    listRecipes({ sort: 'top', limit: 8 }),
    listRecipes({ sort: 'new', limit: 4, community: true }),
    listRecipes({ sort: 'quick', limit: 4 }),
    q<{ handle: string; avatar: any }>(`SELECT handle, avatar FROM users WHERE role <> 'system' ORDER BY created_at DESC LIMIT 4`),
  ]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const showcase = ['rater', 'critique', 'first-dish', 'five-course-friend', 'midnight-snacker'].map((c) => ACHIEVEMENTS.find((a) => a.code === c)!);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="reveal">
            <span className="eyebrow"><span className="chip">New</span> {total} recipes &amp; counting</span>
            <h1>Cook <span className="pinkword">cute</span>.<br />Eat <span className="orangeword">happy</span>.</h1>
            <p className="lede">Gul's Kitchen is a cosy corner of the internet where anyone can share recipes, rate what they cook, chat in the comments and collect adorable badges.</p>
            <div className="cta row">
              <Link href="/explore/all" className="btn btn-pink btn-lg">Find a recipe <Arrow /></Link>
              <Link href={me ? '/new' : '/signup'} className="btn btn-lg">{me ? 'Share yours' : 'Join the kitchen'}</Link>
            </div>
            <div className="proof">
              {members.length ? (
                <span className="stackav">{members.map((m) => <FoodBuddy key={m.handle} avatar={m.avatar} seed={m.handle} size={38} />)}</span>
              ) : null}
              <span>{stats?.members ? `${stats.members} cooks · ${stats.ratings} ratings so far` : 'Be one of the first 100 cooks and earn the Early Bird badge 🐣'}</span>
            </div>
          </div>
          <HeroMascot />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k} style={{ display: 'inline-flex', gap: 34 }}>
              {['🍓 rate it', '🥟 cook it', '🧋 sip it', '🍰 share it', '💬 chat it', '🏆 earn badges', '🎀 make friends', '🥦 get strong'].map((t) => <span key={t + k}>{t} ✦</span>)}
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><div><h2>Pick a vibe</h2><Squiggle /></div></div>
          <div className="cats">
            {SECTIONS.map((s) => (
              <Link key={s.key} href={`/explore/${s.key}`} className={`cat sticker bg-${s.color}`}>
                <span className="em" aria-hidden="true">{s.buddy}</span>
                <b>{s.name}</b>
                <span>{counts[s.key] ?? 0} recipes</span>
              </Link>
            ))}
            <Link href="/explore/all" className="cat sticker bg-lilac">
              <span className="em" aria-hidden="true">🍽️</span><b>All</b><span>{total} recipes</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div><h2>{stats?.ratings ? 'Top rated right now' : "Gul's picks to start with"}</h2><Squiggle /></div>
            <span className="spacer" /><Link href="/explore/all?sort=top" className="btn btn-sm">See all <Arrow /></Link>
          </div>
          <div className="grid">{fresh.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
        </div>
      </section>

      {community.length ? (
        <section className="section">
          <div className="wrap">
            <div className="section-head"><div><h2>Fresh from the community</h2><Squiggle /></div><span className="spacer" /><Link href="/explore/all?sort=new" className="btn btn-sm">Newest <Arrow /></Link></div>
            <div className="grid">{community.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="wrap">
          <div className="sticker bg-butter" style={{ padding: 'clamp(22px, 4vw, 40px)' }}>
            <div className="section-head" style={{ marginBottom: 18 }}>
              <div><h2>Collect them all ✨</h2><p className="muted" style={{ marginTop: 8, maxWidth: '36rem' }}>Every rating, comment and recipe earns XP. Level up from Little Egg to Legendary Gul and unlock {ACHIEVEMENTS.length} badges, including a few secret ones.</p></div>
              <span className="spacer" /><Link href="/achievements" className="btn btn-orange">See every badge <Arrow /></Link>
            </div>
            <div className="badges">
              {showcase.map((a) => (
                <div key={a.code} className="badge sticker">
                  <div className={`medal t${a.tier}`}><span>{a.secret ? '❓' : a.icon}</span></div>
                  <h4>{a.secret ? 'Secret badge' : a.name}</h4>
                  <p>{a.secret ? 'Some badges only reveal themselves once you earn them…' : a.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><div><h2>Quick bites ⚡</h2><Squiggle /></div><span className="spacer" /><Link href="/explore/all?sort=quick" className="btn btn-sm">All quick ones <Arrow /></Link></div>
          <div className="grid">{top.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
        </div>
      </section>
    </>
  );
}
