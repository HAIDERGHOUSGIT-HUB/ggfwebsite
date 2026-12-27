'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Earned = { code: string; name: string; icon: string; tier: number; desc: string };
const Ctx = createContext<(list: Earned[]) => void>(() => {});
export const useCelebrate = () => useContext(Ctx);
const TIERS = ['', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Rainbow'];
const COLORS = ['#FF7FA0', '#FFD166', '#A9EAC4', '#A9D8FF', '#D6B8FF', '#EE7D3E'];

export function CelebrateProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<(Earned & { key: number })[]>([]);
  const [burst, setBurst] = useState(0);

  const celebrate = useCallback((list: Earned[]) => {
    if (!list?.length) return;
    const stamped = list.map((a, i) => ({ ...a, key: Date.now() + i }));
    setToasts((t) => [...t, ...stamped]);
    setBurst((b) => b + 1);
    stamped.forEach((a) => setTimeout(() => setToasts((t) => t.filter((x) => x.key !== a.key)), 6500));
  }, []);

  return (
    <Ctx.Provider value={celebrate}>
      {children}
      {burst ? <Confetti key={burst} /> : null}
      <div className="toasts" aria-live="polite">
        {toasts.map((a) => (
          <div className="toast" key={a.key} role="status">
            <div className={`medal t${a.tier}`}><span>{a.icon}</span></div>
            <div><small>Achievement unlocked · {TIERS[a.tier]}</small><b>{a.name}</b><span className="small muted">{a.desc}</span></div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

function Confetti() {
  const [pieces] = useState(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.4, dur: 2 + Math.random() * 1.6,
    dx: `${(Math.random() - 0.5) * 240}px`, rot: `${Math.random() * 900 - 450}deg`, color: COLORS[i % COLORS.length],
    round: Math.random() > 0.6,
  })));
  const [gone, setGone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGone(true), 4200); return () => clearTimeout(t); }, []);
  if (gone) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} style={{ left: `${p.left}%`, background: p.color, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, borderRadius: p.round ? '50%' : 4, ['--dx' as any]: p.dx, ['--rot' as any]: p.rot }} />
      ))}
    </div>
  );
}

/** Little sparkles that trail the pointer. Off for touch screens and reduced motion. */
export function SparkleTrail() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches) return;
    let last = 0;
    const glyphs = ['✦', '✧', '♡', '⋆'];
    const colors = ['#FF7FA0', '#FFB020', '#EE7D3E', '#9C7BFF'];
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 45) return;
      last = now;
      const s = document.createElement('span');
      s.className = 'sparkle-dot';
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      s.style.left = `${e.clientX + 6}px`; s.style.top = `${e.clientY + 6}px`;
      s.style.color = colors[Math.floor(Math.random() * colors.length)];
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}px`);
      s.style.setProperty('--dy', `${10 + Math.random() * 24}px`);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 800);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return null;
}
