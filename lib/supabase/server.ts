import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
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

/**
 * Every admin page and action starts here. Asked once per request, however many parts of the page need it.
 * is_admin() is answered by the database, so someone removed from the admins loses access at once.
 */
export const requireOwner = cache(async () => {
  if (!isConfigured) redirect('/admin/login');
  const db = await sessionClient();
  const { data } = await db.auth.getClaims();
  if (!data) redirect('/admin/login');
  const { data: owner } = await db.rpc('is_admin');
  if (owner !== true) redirect('/admin/login?denied=1');
  return { db, email: data.claims.email ?? '' };
});
