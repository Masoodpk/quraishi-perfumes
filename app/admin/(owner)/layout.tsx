import Link from 'next/link';
import { AdminNav } from '@/components/admin/nav';
import { STORE_HOME } from '@/lib/site';
import { requireOwner } from '@/lib/supabase/server';
import { signOut } from '../actions';

// Always live: never stored as a ready-made page.
export const dynamic = 'force-dynamic';

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <>
      <header className="ad-top">
        <div className="ad-wrap ad-top__bar">
          <Link href="/admin">Quraishi admin</Link>
          <div><a href={STORE_HOME} target="_blank">View shop</a><form action={signOut}><button>Sign out</button></form></div>
        </div>
        <div className="ad-wrap"><AdminNav /></div>
      </header>
      <main className="ad-wrap ad-main">{children}</main>
    </>
  );
}
