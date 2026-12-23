import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isConfigured, SUPABASE_KEY, SUPABASE_URL } from '@/lib/env';

/** Keeps the owner signed in: renews the session cookie on admin pages. Access itself is checked in requireOwner(). */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isConfigured) return response;

  const db = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await db.auth.getClaims(); // renews an expired session; otherwise needs no trip to Supabase
  return response;
}

export const config = { matcher: '/admin/:path*' };
