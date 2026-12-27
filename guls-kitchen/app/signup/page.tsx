import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { SignupForm } from '@/components/AuthForms';
export const metadata = { title: 'Join' };
export default async function Page() {
  if (await currentUser()) redirect('/');
  return <div className="wrap" style={{ paddingTop: 60 }}><SignupForm /></div>;
}
