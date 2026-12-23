import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isConfigured, SUPABASE_KEY, SUPABASE_URL } from '../env';

/** Supabase client that acts as the signed-in person, so the database rules apply to them. */
export async function sessionClient() {
  const jar = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Pages cannot set cookies; proxy.ts already refreshed the session.
        }
      },
    },
  });
}

/** Every admin page and action starts here. The database checks the owner again on each write. */
export async function requireOwner() {
  if (!isConfigured) redirect('/admin/login');
  const db = await sessionClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect('/admin/login');
  const { data: owner } = await db.rpc('is_admin');
  if (owner !== true) redirect('/admin/login?denied=1');
  return { db, email: data.user.email ?? '' };
}
