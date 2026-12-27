// Chibi "food buddy" avatars, drawn in the same sticker style as the red panda logo.
export type Avatar = { base?: string; color?: string; eyes?: string; mouth?: string; acc?: string; blush?: boolean };

export const BUDDY_OPTIONS = {
  base: ['mochi', 'dumpling', 'toast', 'onigiri', 'boba', 'egg', 'panda'],
  color: ['cream', 'pink', 'mint', 'butter', 'peach', 'sky', 'lilac', 'cocoa'],
  eyes: ['sparkle', 'dot', 'happy', 'wink', 'sleepy'],
  mouth: ['smile', 'cat', 'open', 'tongue'],
  acc: ['none', 'chef', 'bow', 'flower', 'sprout', 'crown', 'glasses'],
};
export const BUDDY_LABELS: Record<string, string> = {
  mochi: 'Mochi', dumpling: 'Dumpling', toast: 'Toast', onigiri: 'Onigiri', boba: 'Boba', egg: 'Egg', panda: 'Red panda',
  sparkle: 'Sparkly', dot: 'Dots', happy: 'Happy', wink: 'Wink', sleepy: 'Sleepy',
  smile: 'Smile', cat: 'Cat mouth', open: 'Yay!', tongue: 'Cheeky',
  none: 'Nothing', chef: 'Chef hat', bow: 'Bow', flower: 'Flower', sprout: 'Sprout', crown: 'Crown', glasses: 'Glasses',
};

const FILL: Record<string, string> = {
  cream: '#FFF5E8', pink: '#FFC6D5', mint: '#BFEFD2', butter: '#FFE59A', peach: '#FFCBA8', sky: '#C9E2FF', lilac: '#E2D6FF', cocoa: '#D9A57E',
};
const INK = '#5A3A2E';

export function hashAvatar(seed: string): Avatar {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (arr: string[], n: number) => arr[(h >> n) % arr.length];
  return { base: pick(BUDDY_OPTIONS.base, 1), color: pick(BUDDY_OPTIONS.color, 4), eyes: pick(['sparkle', 'dot', 'happy'], 7), mouth: pick(BUDDY_OPTIONS.mouth, 9), acc: 'none', blush: true };
}

export function FoodBuddy({ avatar, size = 64, title, seed = 'x' }: { avatar?: Avatar | null; size?: number; title?: string; seed?: string }) {
  const a = { ...hashAvatar(seed), ...(avatar && avatar.base ? avatar : {}) };
  const fill = FILL[a.color || 'cream'] || FILL.cream;
  const faceY = a.base === 'onigiri' ? 74 : a.base === 'boba' ? 76 : a.base === 'toast' ? 66 : 68;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={title || 'Food buddy avatar'} className="buddy">
      {title ? <title>{title}</title> : null}
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <Base kind={a.base!} fill={fill} />
      </g>
      <Face y={faceY} eyes={a.eyes!} mouth={a.mouth!} blush={a.blush !== false} />
      <Accessory kind={a.acc!} base={a.base!} />
      {a.acc === 'glasses' ? (
        <g fill="rgba(255,255,255,.35)" stroke={INK} strokeWidth="4">
          <circle cx="42" cy={faceY} r="13" /><circle cx="78" cy={faceY} r="13" /><path d={`M55 ${faceY} L65 ${faceY}`} />
        </g>
      ) : null}
    </svg>
  );
}

function Base({ kind, fill }: { kind: string; fill: string }) {
  switch (kind) {
    case 'dumpling':
      return (<>
        <path d="M14 84 Q14 34 60 30 Q106 34 106 84 Q60 100 14 84 Z" fill={fill} />
        <path d="M44 36 Q48 46 46 54 M60 31 Q62 42 60 52 M76 36 Q72 46 74 54" fill="none" strokeWidth="4" />
      </>);
    case 'toast':
      return (<>
        <path d="M22 100 L22 52 Q8 48 12 32 Q18 14 60 14 Q102 14 108 32 Q112 48 98 52 L98 100 Q98 106 92 106 L28 106 Q22 106 22 100 Z" fill="#E7A36B" />
        <path d="M32 98 L32 50 Q22 46 25 36 Q30 24 60 24 Q90 24 95 36 Q98 46 88 50 L88 98 Z" fill={fill} strokeWidth="0" />
      </>);
    case 'onigiri':
      return (<>
        <path d="M60 14 Q70 14 78 28 L106 82 Q112 104 90 106 L30 106 Q8 104 14 82 L42 28 Q50 14 60 14 Z" fill={fill === FILL.cream ? '#FFFFFF' : fill} />
        <rect x="40" y="86" width="40" height="20" rx="3" fill="#2E3B33" />
      </>);
    case 'boba':
      return (<>
        <path d="M70 6 L62 40" fill="none" stroke="#FF7FA0" strokeWidth="9" />
        <path d="M70 6 L62 40" fill="none" strokeWidth="3" />
        <path d="M22 36 L98 36 L90 104 Q89 110 82 110 L38 110 Q31 110 30 104 Z" fill={fill} />
        <path d="M18 36 L102 36" strokeWidth="6" />
        {[42, 56, 70, 50, 64].map((x, i) => <circle key={i} cx={x} cy={i < 3 ? 100 : 92} r="5" fill={INK} strokeWidth="0" />)}
      </>);
    case 'egg':
      return (<path d="M60 10 Q100 14 104 70 Q104 108 60 108 Q16 108 16 70 Q20 14 60 10 Z" fill={fill === FILL.cream ? '#FFFFFF' : fill} />);
    case 'panda':
      return (<>
        <path d="M18 46 Q16 12 40 10 Q54 24 50 40 Z" fill="#EE7D3E" />
        <path d="M102 46 Q104 12 80 10 Q66 24 70 40 Z" fill="#EE7D3E" />
        <path d="M27 38 Q28 22 39 19 Q45 28 42 36 Z" fill="#7A3B2C" strokeWidth="0" />
        <path d="M93 38 Q92 22 81 19 Q75 28 78 36 Z" fill="#7A3B2C" strokeWidth="0" />
        <path d="M10 70 Q10 30 60 30 Q110 30 110 70 Q110 106 60 106 Q10 106 10 70 Z" fill="#EE7D3E" />
        <path d="M14 76 Q30 92 60 88 Q90 92 106 76 Q104 104 60 104 Q16 104 14 76 Z" fill="#FFF5E8" strokeWidth="0" />
        <ellipse cx="40" cy="50" rx="7" ry="4.5" fill="#FFF5E8" strokeWidth="0" />
        <ellipse cx="80" cy="50" rx="7" ry="4.5" fill="#FFF5E8" strokeWidth="0" />
      </>);
    default: // mochi
      return (<path d="M10 74 Q10 30 60 30 Q110 30 110 74 Q110 104 60 104 Q10 104 10 74 Z" fill={fill} />);
  }
}

function Face({ y, eyes, mouth, blush }: { y: number; eyes: string; mouth: string; blush: boolean }) {
  const lx = 42, rx = 78;
  const eye = (x: number, right = false) => {
    if (eyes === 'happy' || (eyes === 'wink' && right)) return <path d={`M${x - 7} ${y + 2} Q${x} ${y - 8} ${x + 7} ${y + 2}`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />;
    if (eyes === 'sleepy') return <path d={`M${x - 7} ${y} Q${x} ${y + 6} ${x + 7} ${y}`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />;
    if (eyes === 'dot') return <circle cx={x} cy={y} r="5" fill={INK} />;
    return (<g>
      <ellipse cx={x} cy={y} rx="8" ry="9.5" fill="#2E1C17" />
      <circle cx={x - 2.5} cy={y - 3.5} r="3.4" fill="#fff" />
      <circle cx={x + 3} cy={y + 3.5} r="1.6" fill="#fff" />
    </g>);
  };
  const my = y + 14;
  return (
    <g>
      {blush ? (<><ellipse cx={lx - 10} cy={y + 12} rx="8" ry="5" fill="#FF8FAB" opacity=".55" /><ellipse cx={rx + 10} cy={y + 12} rx="8" ry="5" fill="#FF8FAB" opacity=".55" /></>) : null}
      {eye(lx)}{eye(rx, true)}
      {mouth === 'cat' && <path d={`M52 ${my - 2} Q56 ${my + 4} 60 ${my - 1} Q64 ${my + 4} 68 ${my - 2}`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />}
      {mouth === 'smile' && <path d={`M53 ${my - 2} Q60 ${my + 6} 67 ${my - 2}`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />}
      {mouth === 'open' && <path d={`M53 ${my - 3} Q60 ${my + 10} 67 ${my - 3} Z`} fill="#E8556E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />}
      {mouth === 'tongue' && (<g><path d={`M53 ${my - 2} Q60 ${my + 5} 67 ${my - 2}`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" /><path d={`M60 ${my + 1} Q61 ${my + 9} 66 ${my + 6} L65 ${my}`} fill="#FF7FA0" stroke={INK} strokeWidth="2.5" /></g>)}
    </g>
  );
}

function Accessory({ kind, base }: { kind: string; base: string }) {
  const top = base === 'onigiri' ? 16 : base === 'egg' ? 14 : base === 'toast' ? 16 : base === 'boba' ? 36 : 32;
  const s = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (kind) {
    case 'chef':
      return (<g {...s}>
        <path d={`M38 ${top + 4} Q26 ${top - 4} 34 ${top - 16} Q40 ${top - 26} 52 ${top - 20} Q60 ${top - 32} 70 ${top - 20} Q84 ${top - 26} 88 ${top - 12} Q92 ${top - 2} 82 ${top + 4} Z`} fill="#fff" />
        <rect x="38" y={top - 2} width="44" height="10" rx="4" fill="#fff" />
        <circle cx="76" cy={top + 3} r="3.5" fill="#FF8FAB" strokeWidth="2" />
      </g>);
    case 'bow':
      return (<g {...s} transform={`translate(80 ${top - 4}) rotate(14)`}>
        <path d="M0 0 L-18 -10 Q-24 0 -18 10 Z" fill="#FF7FA0" />
        <path d="M0 0 L18 -10 Q24 0 18 10 Z" fill="#FF7FA0" />
        <circle cx="0" cy="0" r="5" fill="#FF9AAE" />
      </g>);
    case 'flower':
      return (<g {...s} strokeWidth={3} transform={`translate(82 ${top})`}>
        {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="0" cy="-8" rx="6" ry="8" fill="#FFB3C6" transform={`rotate(${r})`} />)}
        <circle r="5" fill="#FFD166" />
      </g>);
    case 'sprout':
      return (<g {...s} transform={`translate(60 ${top})`}>
        <path d="M0 2 L0 -12" fill="none" />
        <path d="M0 -10 Q-16 -24 -20 -8 Q-8 -4 0 -10 Z" fill="#8FDBA8" />
        <path d="M0 -12 Q14 -28 20 -12 Q10 -6 0 -12 Z" fill="#8FDBA8" />
      </g>);
    case 'crown':
      return (<g {...s}><path d={`M40 ${top + 2} L38 ${top - 18} L50 ${top - 8} L60 ${top - 22} L70 ${top - 8} L82 ${top - 18} L80 ${top + 2} Z`} fill="#FFD166" /></g>);
    case 'glasses':
      return null; // drawn over the eyes below
    default:
      return null;
  }
}
