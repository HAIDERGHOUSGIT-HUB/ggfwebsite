import type { Achievement } from '@/lib/achievements';
import { TIER_NAMES } from '@/lib/achievements';
export function Badge({ a, earned, value, when }: { a: Achievement; earned: boolean; value?: number; when?: string }) {
  const hidden = a.secret && !earned;
  const pct = Math.min(100, Math.round(((value ?? 0) / a.goal) * 100));
  return (
    <div className={`badge sticker${earned ? '' : ' locked'}`}>
      <div className={`medal t${a.tier}`}><span>{hidden ? '❓' : a.icon}</span></div>
      <span className="tiername">{TIER_NAMES[a.tier]}</span>
      <h4>{hidden ? 'Secret badge' : a.name}</h4>
      <p>{hidden ? 'Keep cooking and it might reveal itself…' : a.desc}</p>
      {earned ? (
        <span className="tiny" style={{ fontWeight: 800, color: 'var(--pink-d)' }}>✓ Earned{when ? ` ${new Date(when).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''} · +{a.xp} XP</span>
      ) : value !== undefined && !hidden ? (
        <>
          <div className="mini-bar" aria-label={`${value} of ${a.goal}`}><i style={{ width: `${pct}%` }} /></div>
          <span className="tiny muted" style={{ fontWeight: 800 }}>{Math.min(value, a.goal)} / {a.goal} · +{a.xp} XP</span>
        </>
      ) : <span className="tiny muted" style={{ fontWeight: 800 }}>+{a.xp} XP</span>}
    </div>
  );
}
