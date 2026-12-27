'use client';
import { useState } from 'react';
const LINES = ['Boop! 🌸', "What're we cooking?", 'Snack time?', 'Rate me 5 stars! ⭐', 'I love dumplings 🥟', 'Hehe, that tickles!', 'Yes, chef! 👩‍🍳'];
export function HeroMascot() {
  const [n, setN] = useState(0);
  const [boop, setBoop] = useState(false);
  return (
    <div className="hero-art">
      <div className="blob" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/gul-kitchen-logo.svg" alt="Gul, the red panda chef, whisking a bowl"
        className={`mascot${boop ? ' boop' : ''}`}
        onClick={() => { setN((x) => x + 1); setBoop(true); setTimeout(() => setBoop(false), 600); }}
      />
      <div className="speech" aria-live="polite">{n ? LINES[n % LINES.length] : 'Hi! Tap me 👋'}</div>
      {[
        { e: '🍓', s: { top: '8%', left: '2%', ['--r' as any]: '-10deg' } },
        { e: '🥟', s: { bottom: '18%', left: '-2%', animationDelay: '.6s', ['--r' as any]: '8deg' } },
        { e: '🧋', s: { bottom: '4%', right: '4%', animationDelay: '1.2s', ['--r' as any]: '-6deg' } },
        { e: '🍰', s: { top: '40%', right: '-3%', animationDelay: '1.8s', ['--r' as any]: '10deg' } },
        { e: '🎀', s: { top: '62%', left: '8%', animationDelay: '2.4s', fontSize: 30, ['--r' as any]: '-12deg' } },
      ].map((f, i) => <span key={i} className="floaty" style={f.s as React.CSSProperties} aria-hidden="true">{f.e}</span>)}
    </div>
  );
}
