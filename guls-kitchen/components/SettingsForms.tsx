'use client';
import { useActionState, useEffect, useState } from 'react';
import { updateProfile, changePassword, type ProfileState } from '@/lib/actions/profile';
import { FoodBuddy, BUDDY_OPTIONS, BUDDY_LABELS, type Avatar } from './FoodBuddy';
import { useCelebrate } from './Celebrate';

type Badge = { code: string; name: string; icon: string; tier: number };

export function ProfileForm({ initial, earned }: { initial: { display_name: string; bio: string; avatar: Avatar; pins: string[]; handle: string }; earned: Badge[] }) {
  const celebrate = useCelebrate();
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, undefined);
  const [av, setAv] = useState<Avatar>({ blush: true, acc: 'none', ...initial.avatar });
  const [pins, setPins] = useState<string[]>(initial.pins);
  const [bio, setBio] = useState(initial.bio);
  useEffect(() => { if (state?.earned?.length) celebrate(state.earned); }, [state, celebrate]);
  const set = (k: keyof Avatar, v: any) => setAv((a) => ({ ...a, [k]: v }));
  const shuffle = () => setAv({
    base: pickR(BUDDY_OPTIONS.base), color: pickR(BUDDY_OPTIONS.color), eyes: pickR(BUDDY_OPTIONS.eyes),
    mouth: pickR(BUDDY_OPTIONS.mouth), acc: pickR(BUDDY_OPTIONS.acc), blush: Math.random() > 0.2,
  });

  return (
    <form action={action} className="form">
      <section className="sticker" style={{ padding: 24 }}>
        <div className="row" style={{ marginBottom: 14 }}><h2 style={{ fontSize: 28 }}>Your food buddy</h2><span className="spacer" /><button type="button" className="btn btn-sm btn-butter" onClick={shuffle}>🎲 Surprise me</button></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 200px) 1fr', gap: 24, alignItems: 'start' }} className="builder">
          <div className="avatar-big" style={{ width: 190, height: 190 }}><FoodBuddy avatar={av} seed={initial.handle} size={170} /></div>
          <div className="stack" style={{ gap: 12 }}>
            {(Object.keys(BUDDY_OPTIONS) as (keyof typeof BUDDY_OPTIONS)[]).map((k) => (
              <div key={k}>
                <div className="tiny muted" style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 6 }}>{{ base: 'Shape', color: 'Colour', eyes: 'Eyes', mouth: 'Mouth', acc: 'Extra' }[k]}</div>
                <div className="row" style={{ gap: 6 }}>
                  {BUDDY_OPTIONS[k].map((v) => (
                    <button type="button" key={v} onClick={() => set(k, v)} aria-pressed={av[k] === v}
                      className={`pill${av[k] === v ? ' on' : ''}${k === 'color' ? ` bg-${v === 'cream' ? 'butter' : v}` : ''}`}
                      style={{ fontSize: 13, padding: '5px 11px', ...(k === 'color' && av[k] !== v ? { color: 'var(--ink)' } : {}) }}>
                      {k === 'color' ? v[0].toUpperCase() + v.slice(1) : BUDDY_LABELS[v]}
                    </button>
                  ))}
                </div>
                <input type="hidden" name={`av_${k}`} value={(av[k] as string) || BUDDY_OPTIONS[k][0]} />
              </div>
            ))}
            <label className="switch small"><input type="checkbox" name="av_blush" checked={av.blush !== false} onChange={(e) => set('blush', e.target.checked)} /> Rosy cheeks</label>
          </div>
        </div>
      </section>

      <section className="sticker form" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 28 }}>About you</h2>
        <label className="field">Display name<input type="text" name="display_name" defaultValue={initial.display_name} required maxLength={40} /></label>
        <label className="field">Bio <span className="hint">{bio.length}/280 · Favourite food? Signature dish? Kitchen disasters?</span>
          <textarea name="bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280} placeholder="I put chilli crisp on everything 🌶️" />
        </label>
        <p className="tiny muted">Your @handle (@{initial.handle}) and member ID stay the same forever.</p>
      </section>

      <section className="sticker" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 28 }}>Showcase badges</h2>
        <p className="muted small" style={{ margin: '6px 0 14px' }}>Pin up to 3 badges to show on your profile.</p>
        {earned.length ? (
          <div className="row" style={{ gap: 8 }}>
            {earned.map((b) => {
              const on = pins.includes(b.code);
              return (
                <label key={b.code} className={`pill${on ? ' on' : ''}`} style={{ cursor: 'pointer' }}>
                  <input type="checkbox" name="pins" value={b.code} className="sr" checked={on}
                    onChange={() => setPins((p) => on ? p.filter((x) => x !== b.code) : p.length >= 3 ? p : [...p, b.code])} />
                  {b.icon} {b.name}
                </label>
              );
            })}
          </div>
        ) : <p className="muted">Earn your first badge by rating a recipe! ⭐</p>}
      </section>

      {state?.error ? <div className="banner error" role="alert">{state.error}</div> : null}
      {state?.ok ? <div className="banner flash" role="status">{state.ok}</div> : null}
      <div className="row"><span className="spacer" /><button className="btn btn-pink btn-lg" disabled={pending}>{pending ? 'Saving…' : 'Save profile'}</button></div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<ProfileState, FormData>(changePassword, undefined);
  return (
    <form action={action} className="sticker form" style={{ padding: 24 }}>
      <h2 style={{ fontSize: 28 }}>Password</h2>
      <div className="two">
        <label className="field">Current password<input type="password" name="current" required autoComplete="current-password" /></label>
        <label className="field">New password<input type="password" name="next" required minLength={8} autoComplete="new-password" /></label>
      </div>
      {state?.error ? <div className="banner error" role="alert" style={{ margin: 0 }}>{state.error}</div> : null}
      {state?.ok ? <div className="banner flash" role="status" style={{ margin: 0 }}>{state.ok}</div> : null}
      <div className="row"><span className="spacer" /><button className="btn" disabled={pending}>Change password</button></div>
    </form>
  );
}

function pickR<T>(a: T[]) { return a[Math.floor(Math.random() * a.length)]; }
