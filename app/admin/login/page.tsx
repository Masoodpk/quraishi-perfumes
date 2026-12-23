import { signIn, signOut } from '../actions';
import { AdminForm } from '@/components/admin/form';
import { PasswordInput } from '@/components/admin/password';
import { Logo } from '@/components/bits';
import { isConfigured } from '@/lib/env';

export default async function Login({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  return (
    <main className="ad-login">
      <Logo />
      <div className="ad-card">
        <h1>Shop admin</h1>
        {!isConfigured && <p className="ad-msg is-bad">Supabase is not connected yet. Follow docs/SETUP.md, then restart the site.</p>}
        {denied && (
          <form action={signOut} className="ad-msg is-bad">
            This account is not the shop owner. <button className="qp-textbtn">Sign out</button>
          </form>
        )}
        <AdminForm action={signIn} button="Sign in">
          <div className="ad-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
          <div className="ad-field"><label htmlFor="password">Password</label><PasswordInput id="password" name="password" autoComplete="current-password" required /></div>
        </AdminForm>
      </div>
    </main>
  );
}
