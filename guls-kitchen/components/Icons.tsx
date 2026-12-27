// Small inline UI icons (rounded, chunky strokes to match the sticker style).
type P = { className?: string; filled?: boolean };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true };
export const Star = ({ className = 'icon', filled = true }: P) => (
  <svg {...base} className={className} fill={filled ? '#FFD166' : '#FFF'} stroke="#5A3A2E" strokeWidth="2"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></svg>
);
export const Heart = ({ className = 'icon', filled }: P) => (
  <svg {...base} className={className} fill={filled ? '#FF7FA0' : 'none'}><path d="M12 20s-7-4.3-9.2-8.6C1.3 8.3 3 4.8 6.4 4.5c2-.2 3.6.9 4.6 2.4 1-1.5 2.6-2.6 4.6-2.4 3.4.3 5.1 3.8 3.6 6.9C19 15.7 12 20 12 20z" /></svg>
);
export const Chat = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M4 5h16v11H9l-5 4z" /></svg>);
export const Clock = ({ className = 'icon' }: P) => (<svg {...base} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const Users = ({ className = 'icon' }: P) => (<svg {...base} className={className}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.7 2.8 2.4 3 5.2" /></svg>);
export const Bookmark = ({ className = 'icon', filled }: P) => (<svg {...base} className={className} fill={filled ? '#FFD166' : 'none'}><path d="M6 3h12v18l-6-4-6 4z" /></svg>);
export const Check = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M4 12.5l5 5L20 6.5" /></svg>);
export const Search = ({ className = 'icon' }: P) => (<svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>);
export const Flag = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>);
export const Trash = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>);
export const Plus = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>);
export const Menu = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const Arrow = ({ className = 'icon' }: P) => (<svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const Squiggle = () => (
  <svg className="squiggle" viewBox="0 0 140 12" aria-hidden="true"><path d="M2 8 Q12 0 22 6 T42 6 T62 6 T82 6 T102 6 T122 6 T138 4" fill="none" stroke="#FF7FA0" strokeWidth="4" strokeLinecap="round" /></svg>
);
