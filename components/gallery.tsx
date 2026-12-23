'use client';
import { useRef, useState } from 'react';
import { imageUrl } from '@/lib/images';
import { Icon } from './icon';
import { Photo } from './photo';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: el.clientWidth * i, behavior: 'smooth' });
  };

  if (!images.length) return <div className="qp-gal__track"><div className="qp-gal__slide"><Photo alt="" sizes="100vw" /></div></div>;
  const alt = (i: number) => (images.length > 1 ? `${name}, photo ${i + 1} of ${images.length}` : name);

  return (
    <div className="qp-gal">
      <div className="qp-gal__track" ref={track} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {images.map((img, i) => (
          <button key={img} type="button" className="qp-gal__slide" aria-label={`Enlarge ${alt(i)}`} onClick={() => { setAt(i); dialog.current?.showModal(); }}>
            <Photo path={img} alt={alt(i)} sizes="(min-width: 900px) 50vw, 100vw" priority={i === 0} />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <div className="qp-gal__nav">
          {images.map((img, i) => (
            <button key={img} type="button" aria-label={`Show photo ${i + 1}`} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(img, 600)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} className="qp-zoom" aria-label={name} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="qp-iconbtn" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" size={24} /></button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(images[at] ?? images[0], 1400)} alt={alt(at)} loading="lazy" />
      </dialog>
    </div>
  );
}
