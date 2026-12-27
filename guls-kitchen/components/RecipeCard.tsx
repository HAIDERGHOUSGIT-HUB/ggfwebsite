import Link from 'next/link';
import type { RecipeRow } from '@/lib/queries';
import { sectionByKey } from '@/lib/sections';
import { avg, formatMinutes } from '@/lib/util';
import { Stars } from './Stars';
import { FoodBuddy } from './FoodBuddy';
import { Clock, Chat } from './Icons';

export function Cover({ r, big = false }: { r: Pick<RecipeRow, 'emoji' | 'color' | 'image_id' | 'title'>; big?: boolean }) {
  return (
    <div className={`cover bg-${r.color}`}>
      {r.image_id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/image/${r.image_id}`} alt={r.title} loading={big ? 'eager' : 'lazy'} />
      ) : (
        <>
          <span className="dots" aria-hidden="true" />
          <span className="spark" style={{ top: '14%', right: '18%' }} aria-hidden="true">✦</span>
          <span className="spark" style={{ bottom: '16%', left: '14%', fontSize: 13 }} aria-hidden="true">✦</span>
          <span className="em" role="img" aria-label={r.title}>{r.emoji}</span>
        </>
      )}
    </div>
  );
}

export function RecipeCard({ r }: { r: RecipeRow }) {
  const s = sectionByKey(r.section);
  return (
    <Link href={`/recipe/${r.slug}`} className="card sticker">
      <div style={{ position: 'relative' }}>
        <Cover r={r} />
        <span className="tag">{s?.emoji} {s?.short}</span>
        {r.is_seed ? <span className="tag tag-r">Gul's pick</span> : null}
      </div>
      <div className="card-body">
        <h3>{r.title}</h3>
        <Stars value={avg(r.rating_sum, r.rating_count)} count={r.rating_count} />
        <div className="card-meta">
          <span className="row" style={{ gap: 4 }}><Clock className="icon" /> {formatMinutes(r.minutes)}</span>
          <span className="row" style={{ gap: 4 }}><Chat className="icon" /> {r.comment_count ?? 0}</span>
          <span className="spacer" />
          <span className="by"><FoodBuddy avatar={r.author_avatar} seed={r.author_handle} size={24} /> @{r.author_handle}</span>
        </div>
      </div>
    </Link>
  );
}
