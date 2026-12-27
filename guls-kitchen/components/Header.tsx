import Link from 'next/link';
import { currentUser, isBanned, isMod } from '@/lib/auth';
import { untilText } from '@/lib/util';
import { FoodBuddy } from './FoodBuddy';
import { NavToggle } from './NavToggle';
import { Search, Plus } from './Icons';

export async function Header() {
  const me = await currentUser();
  return (
    <>
      <header className="header">
        <div className="wrap" style={{ position: 'relative' }}>
          <Link href="/" className="logo" aria-label="Gul's Kitchen home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/gul-kitchen-icon.svg" alt="" width={56} height={56} />
            <span className="wordmark"><b>Gul's</b> <i>Kitchen</i></span>
          </Link>
          <NavToggle>
            <Link href="/explore/all">Recipes</Link>
            <Link href="/achievements">Badges</Link>
            <Link href="/leaderboard">Top cooks</Link>
            <Link href="/donate">Donate</Link>
            {isMod(me) ? <Link href="/mod">Mod desk</Link> : null}
            {!me ? <Link href="/login">Log in</Link> : null}
          </NavToggle>
          <form action="/explore/all" className="search" role="search">
            <Search />
            <label className="sr" htmlFor="q">Search recipes</label>
            <input id="q" name="q" type="search" placeholder="Search yummy things…" />
          </form>
          {me ? (
            <>
              <Link href="/new" className="btn btn-pink btn-sm" aria-label="Post a recipe"><Plus /> <span className="hide-sm">Post</span></Link>
              <Link href={`/u/${me.handle}`} className="me" aria-label="Your profile">
                <FoodBuddy avatar={me.avatar} seed={me.handle} size={34} />
                <span className="hide-sm">{me.display_name.split(' ')[0]}</span>
              </Link>
            </>
          ) : (
            <Link href="/signup" className="btn btn-pink btn-sm">Join free</Link>
          )}
        </div>
      </header>
      {me && isBanned(me) ? (
        <div className="wrap">
          <div className="banner error" role="alert">
            <span className="big" aria-hidden="true">⏳</span>
            <span>You're on a time-out for about {untilText(me.banned_until!)} ({me.ban_reason}). You can still browse, but posting, rating and comments are paused. <Link href="/rules">Read the kitchen rules</Link>.</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
