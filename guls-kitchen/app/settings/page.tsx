import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { byCode } from '@/lib/achievements';
import { memberId } from '@/lib/util';
import { ProfileForm, PasswordForm } from '@/components/SettingsForms';
import { logout } from '@/lib/actions/auth';

export const metadata = { title: 'Settings' };
export default async function Settings({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const me = await currentUser();
  if (!me) redirect('/login?next=/settings');
  const { welcome } = await searchParams;
  const earned = (await q<{ code: string }>('SELECT code FROM user_achievements WHERE user_id=$1 ORDER BY earned_at', [me.id]))
    .map((r) => byCode.get(r.code)).filter(Boolean).map((a) => ({ code: a!.code, name: a!.name, icon: a!.icon, tier: a!.tier }));
  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="page-head">
        <h1>{welcome ? 'Welcome to the kitchen! 🎉' : 'Your profile'}</h1>
        <p className="lede">{welcome ? 'Make your food buddy and write a little bio to earn your first badge, Glow-Up.' : 'Dress up your food buddy, tweak your bio and pick which badges to show off.'}</p>
        <p className="row" style={{ marginTop: 10 }}><span className="idchip">{memberId(me.member_no)}</span><span className="muted" style={{ fontWeight: 800 }}>@{me.handle}</span></p>
      </div>
      <div className="stack" style={{ gap: 24 }}>
        <ProfileForm initial={{ display_name: me.display_name, bio: me.bio, avatar: me.avatar, pins: me.pinned_badges, handle: me.handle }} earned={earned} />
        <PasswordForm />
        <form action={logout}><button className="btn">Log out 👋</button></form>
      </div>
    </div>
  );
}
