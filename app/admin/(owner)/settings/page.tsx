import { saveSettings } from '@/app/admin/actions';
import { AdminForm } from '@/components/admin/form';
import { PhotoField } from '@/components/admin/photos';
import { getOwnerShop } from '@/lib/admin-shop';
import { SETTING_GROUPS, type Field } from '@/lib/settings';

export default async function SettingsPage() {
  const { settings, categories } = await getOwnerShop();

  const control = (f: Field) => {
    const id = `s-${f.key}`;
    const v = settings[f.key];
    if (f.type === 'image') return <PhotoField name={f.key} value={v} folder="site" />;
    if (f.type === 'textarea') return <textarea id={id} name={f.key} rows={3} maxLength={2000} defaultValue={v} />;
    if (f.type === 'category') {
      return <select id={id} name={f.key} defaultValue={v}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>;
    }
    const type = f.type === 'digits' ? 'tel' : f.type === 'url' ? 'text' : f.type;
    return <input id={id} name={f.key} type={type} maxLength={300} defaultValue={v} placeholder={f.type === 'digits' ? '919876543210' : f.type === 'url' ? 'https://' : undefined} />;
  };

  return (
    <>
      <div className="ad-head"><h1>Settings</h1></div>
      {SETTING_GROUPS.map((g, i) => (
        <details className="ad-card" key={g.title} open={i === 0}>
          <summary>{g.title}</summary>
          {g.help && <p className="ad-help">{g.help}</p>}
          <AdminForm action={saveSettings}>
            <input type="hidden" name="fields" value={g.fields.map((f) => f.key).join(',')} />
            {g.fields.map((f) => f.type === 'checkbox' ? (
              <div className="ad-checks" key={f.key}><label><input type="checkbox" name={f.key} value="1" defaultChecked={!!settings[f.key]} /> {f.label}</label></div>
            ) : (
              <div className="ad-field" key={f.key}>
                {f.type === 'image' ? <span className="ad-label">{f.label}</span> : <label htmlFor={`s-${f.key}`}>{f.label}</label>}
                {control(f)}
                {f.help && <p className="ad-help">{f.help}</p>}
              </div>
            ))}
          </AdminForm>
        </details>
      ))}
    </>
  );
}
