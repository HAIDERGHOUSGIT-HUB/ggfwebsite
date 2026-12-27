import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { countRecipes, listRecipes, type Sort } from '@/lib/queries';
import { SECTIONS, sectionByKey } from '@/lib/sections';
import { RecipeCard } from '@/components/RecipeCard';

export const dynamic = 'force-dynamic';
const PER = 24;
const SORTS: [Sort, string][] = [['new', 'Newest'], ['top', 'Top rated'], ['popular', 'Most cooked'], ['quick', 'Quickest']];

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  return { title: section === 'all' ? 'All recipes' : sectionByKey(section)?.name ?? 'Recipes' };
}

export default async function Explore({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ q?: string; sort?: string; page?: string }> }) {
  const { section } = await params;
  const sp = await searchParams;
  const s = sectionByKey(section);
  if (section !== 'all' && !s) notFound();
  const sort = (SORTS.find(([k]) => k === sp.sort)?.[0] ?? 'new') as Sort;
  const page = Math.max(1, Number(sp.page) || 1);
  const search = (sp.q || '').slice(0, 60).trim();
  const [items, total] = await Promise.all([
    listRecipes({ section, search, sort, limit: PER, offset: (page - 1) * PER }),
    countRecipes(section, search),
  ]);
  const href = (o: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    const v = { q: search || undefined, sort: sort !== 'new' ? sort : undefined, ...o };
    Object.entries(v).forEach(([k, val]) => val !== undefined && val !== '' && u.set(k, String(val)));
    const qs = u.toString();
    return `/explore/${section}${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="wrap">
      <div className="page-head reveal">
        <h1>{s ? <>{s.buddy} {s.name}</> : <>🍽️ All recipes</>}</h1>
        <p className="lede">{search ? `${total} result${total === 1 ? '' : 's'} for “${search}”` : s ? s.blurb : 'Every single recipe in the kitchen, from protein bowls to party punch.'}</p>
      </div>
      <div className="filters" role="navigation" aria-label="Sections">
        <Link href={`/explore/all${search ? `?q=${encodeURIComponent(search)}` : ''}`} className={`pill${section === 'all' ? ' on' : ''}`}>All</Link>
        {SECTIONS.map((x) => <Link key={x.key} href={`/explore/${x.key}${search ? `?q=${encodeURIComponent(search)}` : ''}`} className={`pill${x.key === section ? ' on' : ''}`}>{x.emoji} {x.short}</Link>)}
      </div>
      <div className="filters">
        <span className="muted small" style={{ fontWeight: 800 }}>Sort:</span>
        {SORTS.map(([k, label]) => <Link key={k} href={href({ sort: k === 'new' ? undefined : k, page: undefined })} className={`pill${k === sort ? ' on' : ''}`} style={{ fontSize: 13.5, padding: '6px 12px' }}>{label}</Link>)}
        <span className="spacer" />
        <form className="search" action={`/explore/${section}`} style={{ position: 'relative', width: 260 }}>
          <label className="sr" htmlFor="q2">Search in this section</label>
          <input id="q2" name="q" defaultValue={search} placeholder="Search here…" type="search" />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        </form>
      </div>
      {items.length ? (
        <div className="grid">{items.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
      ) : (
        <div className="empty sticker"><span className="em">🥺</span><h3>Nothing here yet</h3><p className="muted">Try another search, or be the first to share one!</p><Link href="/new" className="btn btn-pink">Post a recipe</Link></div>
      )}
      {total > PER ? (
        <div className="pager">
          {page > 1 ? <Link className="btn" href={href({ page: page - 1 })}>← Previous</Link> : null}
          <span className="pill">Page {page} of {Math.ceil(total / PER)}</span>
          {page * PER < total ? <Link className="btn btn-pink" href={href({ page: page + 1 })}>More yummies →</Link> : null}
        </div>
      ) : null}
    </div>
  );
}
