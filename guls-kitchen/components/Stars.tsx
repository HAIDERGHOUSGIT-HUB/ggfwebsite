import { Star } from './Icons';
export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={count ? `${value} out of 5 from ${count} ratings` : 'Not rated yet'}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} filled={i <= full && !!count} className="" />)}
      <span className="num" style={{ fontSize: size - 2 }}>{count ? `${value.toFixed(1)} (${count})` : 'New'}</span>
    </span>
  );
}
