'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { rateRecipe, toggleSave, toggleTried } from '@/lib/actions/social';
import { useCelebrate } from './Celebrate';
import { Star, Check, Bookmark } from './Icons';

type Props = { recipeId: string; signedIn: boolean; own: boolean; myStars: number; tried: boolean; saved: boolean; triedCount: number; avg: number; count: number };
const WORDS = ['', 'Not for me', 'It was okay', 'Pretty good!', 'So yummy!', 'Chef\'s kiss! 🤌'];

export function RecipeActions(p: Props) {
  const celebrate = useCelebrate();
  const [stars, setStars] = useState(p.myStars);
  const [hover, setHover] = useState(0);
  const [tried, setTried] = useState(p.tried);
  const [saved, setSaved] = useState(p.saved);
  const [triedCount, setTriedCount] = useState(p.triedCount);
  const [score, setScore] = useState({ avg: p.avg, count: p.count });
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  const [pop, setPop] = useState(0);

  if (!p.signedIn) {
    return (
      <div className="sticker bg-butter" style={{ padding: 18 }}>
        <b style={{ fontFamily: 'var(--display)', fontSize: 19 }}>Tried this one?</b>
        <p className="muted small" style={{ margin: '4px 0 12px' }}>Join free to rate it, save it to your cookbook and start collecting badges.</p>
        <div className="row"><Link href="/signup" className="btn btn-pink btn-sm">Join the kitchen</Link><Link href="/login" className="btn btn-sm">Log in</Link></div>
      </div>
    );
  }

  const rate = (n: number) => start(async () => {
    setStars(n); setPop(n); setMsg('');
    const r = await rateRecipe(p.recipeId, n, new Date().getHours());
    if (!r.ok) { setMsg(r.error); setStars(p.myStars); return; }
    setScore({ avg: r.avg, count: r.count });
    celebrate(r.earned ?? []);
  });
  const doTried = () => start(async () => {
    const r = await toggleTried(p.recipeId);
    if (!r.ok) return setMsg(r.error);
    setTried(r.on); setTriedCount(r.count); celebrate(r.earned ?? []);
  });
  const doSave = () => start(async () => {
    const r = await toggleSave(p.recipeId);
    if (!r.ok) return setMsg(r.error);
    setSaved(r.on); celebrate(r.earned ?? []);
  });
  const shown = hover || stars;

  return (
    <div className="sticker" style={{ padding: 18 }}>
      {p.own ? (
        <p className="muted small" style={{ fontWeight: 800 }}>This is your recipe! Others can rate it. Average so far: {score.count ? `${score.avg.toFixed(1)} ★ from ${score.count}` : 'no ratings yet'}.</p>
      ) : (
        <>
          <b style={{ fontFamily: 'var(--display)', fontSize: 19 }}>{stars ? 'Your rating' : 'Rate this recipe'}</b>
          <div className="row" style={{ marginTop: 6 }}>
            <div className="rate" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  className={pop === n ? 'pop' : ''} onMouseEnter={() => setHover(n)} onClick={() => rate(n)} disabled={pending}>
                  <Star filled={n <= shown} className="" />
                </button>
              ))}
            </div>
            <span className="muted" style={{ fontWeight: 800 }}>{WORDS[shown] || ''}</span>
          </div>
        </>
      )}
      <div className="actions" style={{ marginTop: 14 }}>
        <button type="button" className={`btn btn-sm${tried ? ' btn-mint' : ''}`} onClick={doTried} disabled={pending} aria-pressed={tried}>
          <Check /> {tried ? 'I made this!' : 'I made this'} · {triedCount}
        </button>
        <button type="button" className={`btn btn-sm${saved ? ' btn-butter' : ''}`} onClick={doSave} disabled={pending} aria-pressed={saved}>
          <Bookmark filled={saved} /> {saved ? 'Saved' : 'Save'}
        </button>
      </div>
      {msg ? <p className="small" role="alert" style={{ marginTop: 10, color: 'var(--pink-d)', fontWeight: 800 }}>{msg}</p> : null}
    </div>
  );
}
