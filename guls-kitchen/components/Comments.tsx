'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { addComment, deleteComment, heartComment, reportComment, setCommentsEnabled } from '@/lib/actions/social';
import { useCelebrate } from './Celebrate';
import { FoodBuddy } from './FoodBuddy';
import { Heart, Flag, Trash, Chat } from './Icons';

export type CommentView = { id: string; body: string; created: string; ago: string; handle: string; name: string; avatar: any; userId: string; hearts: number; hearted: boolean; level: string; role: string };
type Props = { recipeId: string; enabled: boolean; canToggle: boolean; me: { id: string; mod: boolean; banned: boolean } | null; authorId: string; initial: CommentView[] };

export function Comments({ recipeId, enabled: en, canToggle, me, authorId, initial }: Props) {
  const celebrate = useCelebrate();
  const [enabled, setEnabled] = useState(en);
  const [items, setItems] = useState(initial);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [pending, start] = useTransition();

  const post = () => start(async () => {
    setMsg(null);
    const r = await addComment(recipeId, text);
    if (!r.ok) { setMsg({ kind: 'error', text: r.error }); return; }
    setItems((xs) => [...xs, { id: r.id, body: text.trim(), created: new Date().toISOString(), ago: 'just now', handle: 'you', name: 'You', avatar: null, userId: me!.id, hearts: 0, hearted: false, level: '', role: 'user' }]);
    setText('');
    celebrate(r.earned ?? []);
  });
  const toggle = () => start(async () => {
    const r = await setCommentsEnabled(recipeId, !enabled);
    if (r.ok) setEnabled(r.on); else setMsg({ kind: 'error', text: r.error });
  });

  return (
    <section className="panel sticker" aria-labelledby="comments-h">
      <div className="row" style={{ marginBottom: 14 }}>
        <h2 id="comments-h" style={{ margin: 0 }}>Comments <span className="muted">({enabled ? items.length : 0})</span></h2>
        <span className="spacer" />
        {canToggle ? (
          <label className="switch small"><input type="checkbox" checked={enabled} onChange={toggle} disabled={pending} /> Comments {enabled ? 'on' : 'off'}</label>
        ) : null}
      </div>
      {!enabled ? (
        <div className="empty" style={{ padding: 20 }}><span className="em">🤫</span><p className="muted">The chef turned comments off for this recipe.</p></div>
      ) : (
        <>
          <div className="comments">
            {items.length === 0 ? <p className="muted">No comments yet. Say something nice! 💬</p> : null}
            {items.map((c) => <CommentItem key={c.id} c={c} me={me} authorId={authorId} onGone={() => setItems((xs) => xs.filter((x) => x.id !== c.id))} />)}
          </div>
          <div style={{ marginTop: 18 }}>
            {!me ? (
              <p className="muted"><Link href="/login">Log in</Link> or <Link href="/signup">join</Link> to comment.</p>
            ) : me.banned ? (
              <p className="muted">You can comment again when your time-out ends.</p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); post(); }} className="stack">
                <label className="sr" htmlFor="newc">Write a comment</label>
                <textarea id="newc" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Did you make it? Any tweaks? Be kind ♡" required />
                <div className="row">
                  <span className="tiny muted">{text.length}/1000 · Spam gets a time-out. <Link href="/rules">Kitchen rules</Link></span>
                  <span className="spacer" />
                  <button className="btn btn-pink" disabled={pending || !text.trim()}><Chat /> Post comment</button>
                </div>
              </form>
            )}
            {msg ? <p role="alert" className="small" style={{ marginTop: 10, fontWeight: 800, color: msg.kind === 'error' ? 'var(--pink-d)' : 'inherit' }}>{msg.text}</p> : null}
          </div>
        </>
      )}
    </section>
  );
}

function CommentItem({ c, me, authorId, onGone }: { c: CommentView; me: Props['me']; authorId: string; onGone: () => void }) {
  const [hearts, setHearts] = useState(c.hearts);
  const [hearted, setHearted] = useState(c.hearted);
  const [reported, setReported] = useState(false);
  const [note, setNote] = useState('');
  const [pending, start] = useTransition();
  const mine = me?.id === c.userId;
  const canDelete = mine || me?.mod || me?.id === authorId;

  return (
    <article className="comment">
      {c.handle === 'you' ? <FoodBuddy seed="you" size={48} /> : <Link href={`/u/${c.handle}`} aria-label={`@${c.handle}`}><FoodBuddy avatar={c.avatar} seed={c.handle} size={48} /></Link>}
      <div>
        <div className="who">
          {c.handle === 'you' ? <span>You</span> : <Link href={`/u/${c.handle}`}>{c.name}</Link>}
          {c.handle !== 'you' ? <span className="tiny muted">@{c.handle}</span> : null}
          {c.userId === authorId ? <span className="lvl" style={{ background: 'var(--c-pink)' }}>Chef</span> : null}
          {c.role === 'mod' || c.role === 'admin' ? <span className="lvl" style={{ background: 'var(--c-mint)' }}>Mod</span> : null}
          {c.level ? <span className="lvl">{c.level}</span> : null}
          <span className="tiny muted">· {c.ago}</span>
        </div>
        <p className="text">{c.body}</p>
        <div className="tools">
          <button className={`mini${hearted ? ' on' : ''}`} disabled={!me || mine || pending} aria-pressed={hearted}
            onClick={() => start(async () => { const r = await heartComment(c.id); if (r.ok) { setHearted(r.on); setHearts(r.count); } else setNote(r.error); })}>
            <Heart filled={hearted} /> {hearts || ''}
          </button>
          {me && !mine ? (
            <button className="mini" disabled={reported || pending}
              onClick={() => { if (!confirm('Report this comment to the moderators?')) return; start(async () => { await reportComment(c.id, 'reported'); setReported(true); setNote('Thanks, the mods will take a look.'); }); }}>
              <Flag /> {reported ? 'Reported' : 'Report'}
            </button>
          ) : null}
          {canDelete ? (
            <button className="mini" disabled={pending}
              onClick={() => { if (!confirm('Delete this comment?')) return; start(async () => { const r = await deleteComment(c.id); if (r.ok) onGone(); else setNote(r.error); }); }}>
              <Trash /> Delete
            </button>
          ) : null}
          {note ? <span className="tiny muted" role="status">{note}</span> : null}
        </div>
      </div>
    </article>
  );
}
