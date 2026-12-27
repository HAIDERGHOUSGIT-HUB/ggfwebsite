import { redirect } from 'next/navigation';
import { currentUser, isBanned } from '@/lib/auth';
import { untilText } from '@/lib/util';
import { RecipeForm } from '@/components/RecipeForm';

export const metadata = { title: 'Share a recipe' };
export default async function NewRecipe() {
  const me = await currentUser();
  if (!me) redirect('/login?next=/new');
  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="page-head"><h1>Share a recipe 🍳</h1><p className="lede">Your first one earns the First Dish badge. Others can rate it, cook it and leave comments.</p></div>
      {isBanned(me) ? <div className="banner error">You can post again in about {untilText(me.banned_until!)}.</div> : <RecipeForm />}
    </div>
  );
}
