'use server';
import { createClient } from '@supabase/supabase-js';
import { isConfigured, SUPABASE_KEY, SUPABASE_URL } from '@/lib/env';

export type NewsState = { ok: boolean; message: string } | null;

export async function subscribe(_: NewsState, form: FormData): Promise<NewsState> {
  const done = { ok: true, message: 'Thank you. You are on the list.' };
  if (form.get('website')) return done; // hidden field: only bots fill it in

  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, message: 'Please enter a valid email address.' };
  if (!isConfigured) return { ok: false, message: 'Something went wrong. Please try again.' };

  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { error } = await db.from('subscribers').insert({ email });
  // 23505 = already on the list. Say the same thing, so nobody can check who is subscribed.
  return !error || error.code === '23505' ? done : { ok: false, message: 'Something went wrong. Please try again.' };
}
