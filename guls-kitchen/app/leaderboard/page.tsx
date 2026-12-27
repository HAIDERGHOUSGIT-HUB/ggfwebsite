import Link from 'next/link';
import { q } from '@/lib/db';
import { levelFor, byCode } from '@/lib/achievements';
import { FoodBuddy } from '@/components/FoodBuddy';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Top cooks' };

export default async function Leaderboard() {
  const rows = await q<any>(`
    SELECT u.handle, u.display_name, u.avatar, u.pinned_badges,
      (SELECT count(*) FROM ratings WHERE user_id=u.id)::int ratings,
      (SELECT count(*) FROM recipes WHERE author_id=u.id AND NOT hidden)::int recipes,
      (SELECT count(*) FROM user_achievements WHERE user_id=u.id)::int badges,
      ((SELECT count(*) FROM ratings WHERE user_id=u.id)*5 + (SELECT count(*) FROM comments WHERE user_id=u.id)*3
       + (SELECT count(*) FROM tried WHERE user_id=u.id)*10 + (SELECT count(*) FROM recipes WHERE author_id=u.id AND NOT hidden)*25
       + coalesce((SELECT sum(CASE ${[...byCode.values()].map((a) => `WHEN code='${a.code}' THEN ${a.xp}`).join(' ')} ELSE 0 END) FROM user_achievements WHERE user_id=u.id),0))::int xp
    FROM users u WHERE u.role <> 'system' AND (u.banned_until IS NULL OR u.banned_until < now())
    ORDER BY xp DESC, u.created_at ASC LIMIT 50`);
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="page-head reveal"><h1>Top cooks 🏆</h1><p className="lede">The busiest, kindest, most badge-covered cooks in the kitchen.</p></div>
      {rows.length ? (
        <div className="scroll-x">
          <table className="table">
            <thead><tr><th>#</th><th>Cook</th><th>Level</th><th>XP</th><th>Badges</th></tr></thead>
            <tbody>
              {rows.map((r, i) => {
                const lv = levelFor(r.xp);
                return (
                  <tr key={r.handle} className="rowcard">
                    <td className="rank">{medals[i] ?? i + 1}</td>
                    <td><Link href={`/u/${r.handle}`} className="row" style={{ textDecoration: 'none', gap: 10 }}><FoodBuddy avatar={r.avatar} seed={r.handle} size={42} /><span><b style={{ fontFamily: 'var(--display)' }}>{r.display_name}</b><br /><span className="tiny muted">@{r.handle}</span></span></Link></td>
                    <td><span className="lvl">{lv.icon} {lv.title}</span></td>
                    <td style={{ fontWeight: 800 }}>{r.xp}</td>
                    <td>{(r.pinned_badges as string[]).map((c) => byCode.get(c)?.icon).filter(Boolean).join(' ')} <span className="tiny muted">{r.badges}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="empty sticker"><span className="em">🏁</span><p className="muted">No cooks yet. <Link href="/signup">Be the very first!</Link></p></div>}
    </div>
  );
}
