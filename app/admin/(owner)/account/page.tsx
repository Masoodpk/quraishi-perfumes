import { changePassword } from '@/app/admin/actions';
import { AdminForm } from '@/components/admin/form';
import { PasswordInput } from '@/components/admin/password';
import { requireOwner } from '@/lib/supabase/server';

export default async function Account() {
  const { email } = await requireOwner();
  return (
    <>
      <div className="ad-head"><h1>Account</h1></div>
      <div className="ad-card">
        <h2>Change password</h2>
        <p className="ad-help">Signed in as {email}</p>
        <AdminForm action={changePassword} button="Change password">
          <input type="hidden" name="username" value={email} autoComplete="username" />
          <div className="ad-field"><label htmlFor="current">Current password</label><PasswordInput id="current" name="current" autoComplete="current-password" required /></div>
          <div className="ad-field"><label htmlFor="next">New password</label><PasswordInput id="next" name="next" autoComplete="new-password" minLength={10} required /><p className="ad-help">At least 10 characters.</p></div>
          <div className="ad-field"><label htmlFor="repeat">New password again</label><PasswordInput id="repeat" name="repeat" autoComplete="new-password" minLength={10} required /></div>
        </AdminForm>
      </div>
    </>
  );
}
