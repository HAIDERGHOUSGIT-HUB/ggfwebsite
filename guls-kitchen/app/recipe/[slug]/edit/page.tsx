import { notFound, redirect } from 'next/navigation';
import { currentUser, isMod } from '@/lib/auth';
import { getRecipe } from '@/lib/queries';
import { RecipeForm } from '@/components/RecipeForm';

export const metadata = { title: 'Edit recipe' };
export default async function EditRecipe({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const me = await currentUser();
  if (!me) redirect(`/login?next=/recipe/${slug}/edit`);
  const r = await getRecipe(slug);
  if (!r) notFound();
  if (r.author_id !== me.id && !isMod(me)) redirect(`/recipe/${slug}`);
  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="page-head"><h1>Edit recipe ✏️</h1></div>
      <RecipeForm initial={{ ...r, source_url: r.source_url }} />
    </div>
  );
}
