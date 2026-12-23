import { removeSubscriber } from '@/app/admin/actions';
import { requireOwner } from '@/lib/supabase/server';

export default async function Subscribers() {
  const { db } = await requireOwner();
  const { data, error } = await db.from('subscribers').select('email, created_at').order('created_at', { ascending: false }).limit(1000);
  if (error) throw new Error(error.message);
  return (
    <>
      <div className="ad-head"><h1>Newsletter emails <small>{data.length}</small></h1></div>
      {data.length ? (
        <>
          <div className="ad-card"><div className="ad-field"><label htmlFor="all">All emails, ready to copy</label><textarea id="all" readOnly rows={3} value={data.map((s) => s.email).join(', ')} /><p className="ad-help">Paste them in the BCC field, never in To, so customers cannot see each other.</p></div></div>
          <ul className="ad-list">{data.map((s) => (
            <li key={s.email}><form action={removeSubscriber}><span className="ad-list__main"><strong>{s.email}</strong><span>{new Date(s.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })}</span></span><input type="hidden" name="email" value={s.email} /><button className="ad-delete">Remove</button></form></li>
          ))}</ul>
        </>
      ) : <p className="ad-empty">Nobody has joined yet. Emails from the homepage form appear here.</p>}
    </>
  );
}
