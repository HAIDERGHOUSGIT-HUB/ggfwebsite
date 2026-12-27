import Link from 'next/link';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { currentUser, isMod } from '@/lib/auth';
import { timeAgo, untilText } from '@/lib/util';
import { modBan, modComment, modSetRole, modUnban } from '@/lib/actions/mod';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mod desk' };

export default async function ModDesk({ searchParams }: { searchParams: Promise<{ handle?: string }> }) {
  const me = await currentUser();
  if (!isMod(me)) redirect('/');
  const { handle = '' } = await searchParams;
  const [reported, strikes, bans] = await Promise.all([
    q<any>(`SELECT c.id, c.body, c.hidden, c.created_at, u.handle, r.slug, r.title, count(rep.*)::int reports
              FROM comments c JOIN users u ON u.id=c.user_id JOIN recipes r ON r.id=c.recipe_id
              JOIN reports rep ON rep.comment_id=c.id AND NOT rep.resolved
             GROUP BY c.id, u.handle, r.slug, r.title ORDER BY reports DESC, c.created_at DESC LIMIT 50`),
    q<any>(`SELECT s.reason, s.excerpt, s.created_at, u.handle FROM strikes s JOIN users u ON u.id=s.user_id ORDER BY s.created_at DESC LIMIT 30`),
    q<any>(`SELECT u.id, u.handle, u.banned_until, u.ban_reason FROM users u WHERE u.banned_until > now() ORDER BY u.banned_until DESC`),
  ]);
  return (
    <div className="wrap">
      <div className="page-head"><h1>Mod desk 🛡️</h1><p className="lede">Reported comments, spam strikes and time-outs. Spam is caught automatically: 3 strikes in 24 hours gives a time-out of 1 hour, then 24 hours, 7 days and 30 days for repeat offenders.</p></div>
      <div className="two" style={{ alignItems: 'start' }}>
        <form action={modBan} className="sticker form" style={{ padding: 22 }}>
          <h2 style={{ fontSize: 24 }}>Give a time-out</h2>
          <label className="field">@handle<input type="text" name="handle" defaultValue={handle} required /></label>
          <label className="field">How long<select name="hours" defaultValue="24"><option value="1">1 hour</option><option value="24">24 hours</option><option value="168">7 days</option><option value="720">30 days</option><option value="8760">1 year</option></select></label>
          <label className="field">Reason<input type="text" name="reason" required maxLength={200} placeholder="Spamming links" /></label>
          <button className="btn btn-pink">Start time-out</button>
        </form>
        {me!.role === 'admin' ? (
          <form action={modSetRole} className="sticker form" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 24 }}>Moderators</h2>
            <label className="field">@handle<input type="text" name="handle" required /></label>
            <label className="field">Role<select name="role"><option value="mod">Moderator</option><option value="user">Regular member</option></select></label>
            <button className="btn">Update role</button>
          </form>
        ) : null}
      </div>

      <section className="section">
        <h2 style={{ fontSize: 30, marginBottom: 14 }}>Reported comments ({reported.length})</h2>
        {reported.length ? reported.map((c) => (
          <div key={c.id} className="comment" style={{ gridTemplateColumns: '1fr', marginBottom: 12 }}>
            <div>
              <div className="who"><Link href={`/u/${c.handle}`}>@{c.handle}</Link><span className="tiny muted">on <Link href={`/recipe/${c.slug}`}>{c.title}</Link> · {timeAgo(c.created_at)} · {c.reports} report{c.reports > 1 ? 's' : ''}{c.hidden ? ' · hidden' : ''}</span></div>
              <p className="text">{c.body}</p>
              <div className="tools">
                {(['delete', c.hidden ? 'restore' : 'hide', 'dismiss'] as const).map((a) => (
                  <form key={a} action={modComment}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="action" value={a} /><button className="btn btn-sm">{{ delete: 'Delete', restore: 'Restore', hide: 'Hide', dismiss: 'Dismiss reports' }[a]}</button></form>
                ))}
                <Link className="btn btn-sm" href={`/mod?handle=${c.handle}`}>Time-out @{c.handle}</Link>
              </div>
            </div>
          </div>
        )) : <p className="muted">Nothing reported. The kitchen is peaceful. 🌸</p>}
      </section>

      <div className="two" style={{ alignItems: 'start' }}>
        <section className="sticker" style={{ padding: 22 }}>
          <h2 style={{ fontSize: 24, marginBottom: 10 }}>On time-out ({bans.length})</h2>
          {bans.length ? bans.map((b) => (
            <div key={b.id} className="row" style={{ padding: '8px 0', borderBottom: '2px dashed rgba(90,58,46,.2)' }}>
              <Link href={`/u/${b.handle}`}>@{b.handle}</Link><span className="tiny muted">{untilText(b.banned_until)} left · {b.ban_reason}</span><span className="spacer" />
              <form action={modUnban}><input type="hidden" name="user_id" value={b.id} /><button className="btn btn-sm">Lift</button></form>
            </div>
          )) : <p className="muted">Nobody right now.</p>}
        </section>
        <section className="sticker" style={{ padding: 22 }}>
          <h2 style={{ fontSize: 24, marginBottom: 10 }}>Latest spam strikes</h2>
          {strikes.length ? strikes.map((s, i) => (
            <div key={i} style={{ padding: '8px 0', borderBottom: '2px dashed rgba(90,58,46,.2)' }}>
              <b>@{s.handle}</b> <span className="lvl">{s.reason}</span> <span className="tiny muted">{timeAgo(s.created_at)}</span>
              <div className="tiny muted" style={{ wordBreak: 'break-word' }}>{s.excerpt}</div>
            </div>
          )) : <p className="muted">No strikes yet.</p>}
        </section>
      </div>
    </div>
  );
}
