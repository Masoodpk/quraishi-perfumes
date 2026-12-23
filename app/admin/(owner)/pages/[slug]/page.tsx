import { notFound } from 'next/navigation';
import { savePage } from '@/app/admin/actions';
import { AdminForm } from '@/components/admin/form';
import { getOwnerShop } from '@/lib/admin-shop';

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getOwnerShop()).pages.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <div className="ad-head"><h1>{p.title}</h1><a className="qp-link" href={`/${p.slug}`} target="_blank">View page</a></div>
      <div className="ad-card">
        <AdminForm action={savePage}>
          <input type="hidden" name="slug" value={p.slug} />
          <div className="ad-field"><label htmlFor="title">Title</label><input id="title" name="title" defaultValue={p.title} required maxLength={120} /></div>
          <div className="ad-field">
            <label htmlFor="body">Text</label>
            <textarea id="body" name="body" rows={18} maxLength={20000} defaultValue={p.body} />
            <p className="ad-help">Leave an empty line between paragraphs. Start a line with ## for a heading, or with - for a list.</p>
          </div>
        </AdminForm>
      </div>
    </>
  );
}
