import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { LoginForm } from '@/components/AuthForms';
export const metadata = { title: 'Log in' };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentUser()) redirect('/');
  const { next } = await searchParams;
  return <div className="wrap" style={{ paddingTop: 60 }}><LoginForm next={next} /></div>;
}
