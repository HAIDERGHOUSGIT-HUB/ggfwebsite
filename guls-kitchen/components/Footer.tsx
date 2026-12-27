import Link from 'next/link';
import { SECTIONS } from '@/lib/sections';
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="brand stack">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/gul-kitchen-logo-horizontal.svg" alt="Gul's Kitchen" style={{ height: 110, width: 'auto', marginLeft: -20 }} />
          <p className="muted">A cosy little kitchen where anyone can share recipes, rate what they cook and collect cute badges.</p>
          <p className="tiny muted">Starter recipes are our own write-ups and each links to the page that inspired it.</p>
        </div>
        <div>
          <h4>Sections</h4>
          {SECTIONS.map((s) => <Link key={s.key} href={`/explore/${s.key}`}>{s.emoji} {s.name}</Link>)}
          <Link href="/explore/all">🍽️ All recipes</Link>
        </div>
        <div>
          <h4>Kitchen</h4>
          <Link href="/new">Post a recipe</Link>
          <Link href="/achievements">Badges &amp; levels</Link>
          <Link href="/leaderboard">Top cooks</Link>
          <Link href="/donate">Donate to us 💖</Link>
          <Link href="/rules">Kitchen rules</Link>
        </div>
      </div>
    </footer>
  );
}
