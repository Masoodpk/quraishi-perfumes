'use client';
import { useId, useState } from 'react';
import { imageUrl } from '@/lib/images';
import { browserClient } from '@/lib/supabase/browser';
import { Icon } from '../icon';

async function toJpeg(bitmap: ImageBitmap, width: number, quality: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round((bitmap.height / bitmap.width) * width));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#f8f4ec'; // see-through PNGs get the page colour, not black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('jpeg'))), 'image/jpeg', quality));
}

/** Shrinks a phone photo (often 4 MB and more) to two web sizes, then uploads both. */
async function upload(file: File, folder: string): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('This file could not be opened. Use a JPG, PNG or WebP photo.');
  });
  const path = `${folder}/${crypto.randomUUID()}`;
  const widest = Math.min(1400, bitmap.width, (1800 * bitmap.width) / bitmap.height);
  const bucket = browserClient().storage.from('shop');
  for (const [size, width, quality] of [[1400, widest, 0.82], [600, Math.min(600, widest), 0.78]] as const) {
    const { error } = await bucket.upload(`${path}-${size}.jpg`, await toJpeg(bitmap, width, quality), { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw new Error('The photo was not uploaded. Check your connection and try again.');
  }
  bitmap.close();
  return path;
}

type Props = { value: string[]; onChange: (v: string[]) => void; folder: string; max: number; onBusy?: (busy: boolean) => void };

export function Photos({ value, onChange, folder, max, onBusy }: Props) {
  const id = useId();
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])].slice(0, max === 1 ? 1 : max - value.length);
    e.target.value = '';
    if (!files.length) return;
    setError('');
    setBusy(files.length);
    onBusy?.(true);
    let list = max === 1 ? [] : value;
    try {
      for (const f of files) {
        list = [...list, await upload(f, folder)];
        onChange(list);
        setBusy((n) => n - 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The photo was not uploaded.');
    }
    setBusy(0);
    onBusy?.(false);
  };

  const makeFirst = (i: number) => onChange([value[i], ...value.filter((_, j) => j !== i)]);

  return (
    <div className="ad-photos">
      <ul>
        {value.map((p, i) => (
          <li key={p}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(p, 600)} alt={`Photo ${i + 1}`} />
            <button type="button" className="ad-photos__x" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(value.filter((x) => x !== p))}><Icon name="close" size={16} /></button>
            {max > 1 && (i === 0 ? <span>Main photo</span> : <button type="button" className="ad-photos__main" onClick={() => makeFirst(i)}>Make main</button>)}
          </li>
        ))}
        {(value.length < max || max === 1) && (
          <li>
            <label htmlFor={id} className="ad-photos__add">
              <Icon name="plus" size={24} />
              <span>{busy ? `Uploading ${busy}…` : max === 1 && value.length ? 'Change photo' : max > 1 ? 'Add photos' : 'Add photo'}</span>
              <input id={id} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} disabled={busy > 0} onChange={pick} />
            </label>
          </li>
        )}
      </ul>
      {error && <p className="ad-msg is-bad" role="alert">{error}</p>}
    </div>
  );
}

/** One photo inside a normal form. */
export function PhotoField({ name, value, folder }: { name: string; value: string; folder: string }) {
  const [v, setV] = useState(value ? [value] : []);
  return (
    <>
      <input type="hidden" name={name} value={v[0] ?? ''} />
      <Photos value={v} onChange={setV} folder={folder} max={1} />
    </>
  );
}
