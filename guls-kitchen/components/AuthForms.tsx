'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { login, signup, type FormState } from '@/lib/actions/auth';
import { FoodBuddy, hashAvatar } from './FoodBuddy';

export function SignupForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signup, undefined);
  const [handle, setHandle] = useState('');
  return (
    <form action={action} className="auth sticker form">
      <div className="buddyhead"><FoodBuddy avatar={{ ...hashAvatar(handle || 'hello'), acc: 'chef' }} size={92} /></div>
      <h1>Join the kitchen</h1>
      <p className="center muted">Free forever. Your food buddy changes as you type your @handle. You can dress it up later!</p>
      <label className="field">Display name<input type="text" name="display_name" required maxLength={40} autoComplete="nickname" placeholder="Gul" /></label>
      <label className="field">@handle <span className="hint">3 to 20 letters, numbers or underscores. This is your unique ID.</span>
        <input type="text" name="handle" required pattern="[A-Za-z0-9_]{3,20}" value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} autoComplete="username" placeholder="mochi_lover" />
      </label>
      <label className="field">Email<input type="email" name="email" required autoComplete="email" /></label>
      <label className="field">Password <span className="hint">At least 8 characters</span><input type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true" />
      {state?.error ? <div className="banner error" role="alert" style={{ margin: 0 }}>{state.error}</div> : null}
      <button className="btn btn-pink btn-lg" disabled={pending}>{pending ? 'Creating…' : 'Create my account 🎀'}</button>
      <p className="center small muted">By joining you agree to the <Link href="/rules">kitchen rules</Link>. Already a member? <Link href="/login">Log in</Link></p>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, undefined);
  return (
    <form action={action} className="auth sticker form">
      <div className="buddyhead"><FoodBuddy avatar={{ base: 'panda', eyes: 'sparkle', mouth: 'open', acc: 'chef', blush: true }} size={92} /></div>
      <h1>Welcome back!</h1>
      <input type="hidden" name="next" value={next || '/'} />
      <label className="field">Email or @handle<input type="text" name="who" required autoComplete="username" /></label>
      <label className="field">Password<input type="password" name="password" required autoComplete="current-password" /></label>
      {state?.error ? <div className="banner error" role="alert" style={{ margin: 0 }}>{state.error}</div> : null}
      <button className="btn btn-pink btn-lg" disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</button>
      <p className="center small muted">New here? <Link href="/signup">Join the kitchen</Link></p>
    </form>
  );
}
