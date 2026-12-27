import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { ACHIEVEMENTS, LEVELS } from '@/lib/achievements';
import { profileProgress } from '@/lib/progress';
import { Badge } from '@/components/Badge';
import { Squiggle } from '@/components/Icons';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Badges & levels' };

export default async function Achievements() {
  const me = await currentUser();
  const prog = me ? await profileProgress(me.id) : null;
  const earned = new Map(prog?.earned.map((e) => [e.code, e.earned_at]) ?? []);
  const groups = [...new Set(ACHIEVEMENTS.map((a) => a.group))];
  return (
    <div className="wrap">
      <div className="page-head reveal">
        <h1>Badges &amp; levels 🏅</h1>
        <p className="lede">Rate, cook, comment and share to earn XP and unlock {ACHIEVEMENTS.length} badges in five tiers: Bronze, Silver, Gold, Diamond and Rainbow. A few are secret.</p>
      </div>
      {prog ? (
        <div className="sticker bg-pink" style={{ padding: 22, marginBottom: 30 }}>
          <div className="row"><b style={{ fontFamily: 'var(--display)', fontSize: 24 }}>{prog.level.icon} You're Level {prog.level.level}: {prog.level.title}</b><span className="spacer" /><span style={{ fontWeight: 800 }}>{earned.size} / {ACHIEVEMENTS.length} badges</span></div>
          <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${Math.max(4, prog.level.pct)}%` }} /></div>
          <p className="small" style={{ marginTop: 8, fontWeight: 800 }}>{prog.level.next ? `${prog.level.next.xp - prog.level.xp} XP until ${prog.level.next.icon} ${prog.level.next.title}` : 'Max level! You are legendary. 🌹'}</p>
        </div>
      ) : (
        <div className="banner" style={{ marginBottom: 30 }}><span className="big">🎀</span><span><Link href="/signup">Join free</Link> to start earning badges. Your very first rating unlocks <b>Rater</b>!</span></div>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <h2 style={{ fontSize: 34 }}>Levels</h2><Squiggle />
        <div className="row" style={{ marginTop: 16, gap: 12 }}>
          {LEVELS.map((l, i) => (
            <div key={l.title} className={`sticker ${prog && prog.level.level > i ? 'bg-butter' : ''}`} style={{ padding: '12px 16px', textAlign: 'center', minWidth: 120 }}>
              <div style={{ fontSize: 34 }}>{l.icon}</div>
              <b style={{ fontFamily: 'var(--display)' }}>Lv {i + 1} · {l.title}</b>
              <div className="tiny muted" style={{ fontWeight: 800 }}>{l.xp} XP</div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 14 }}>XP: rating +5, comment +3, “I made this” +10, sharing a recipe +25, plus every badge's bonus XP.</p>
      </section>

      {groups.map((g) => (
        <section key={g} className="section" style={{ paddingTop: 10 }}>
          <h2 style={{ fontSize: 30, marginBottom: 16 }}>{g}</h2>
          <div className="badges">
            {ACHIEVEMENTS.filter((a) => a.group === g).map((a) => (
              <Badge key={a.code} a={a} earned={earned.has(a.code)} when={earned.get(a.code)} value={prog ? prog.stats[a.stat] : undefined} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
