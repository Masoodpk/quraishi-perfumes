'use client';

import { useEffect, useRef } from 'react';
import type { Film } from './motion';

/**
 * The canvas behind the page. The 3D scene and the animation code are loaded after the
 * page itself. Visitors who ask for less motion, and devices without 3D, get still photos.
 */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = canvas.closest<HTMLElement>('.ld')!;
    const html = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const { signal } = events;
    let film: Film | null = null;
    let gone = false;
    const photos = () => { film?.stop(); film = null; delete html.dataset.film; root.dataset.tone = 'dark'; };

    if (html.dataset.film !== undefined) {
      Promise.all([import('./scene/scene'), import('./motion'), document.fonts.ready])
        .then(async ([{ createScene }, { direct }]) => {
          const scene = await createScene(canvas);
          if (!gone) film = direct(root, scene);
        })
        .catch((e) => { console.warn('3D is not available here, showing photos instead.', e); if (!gone) photos(); });
    }
    calm.addEventListener('change', () => { if (calm.matches) photos(); }, { signal });
    canvas.addEventListener('webglcontextlost', photos, { signal });

    root.addEventListener('click', (e) => {
      if (!film) return;
      const el = e.target as HTMLElement;
      if (el.closest('[data-spray]')) film.spray();
      if (el.closest('[data-discover]')) { e.preventDefault(); film.discover(); }
      const door = el.closest<HTMLAnchorElement>('[data-door]');
      if (door && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        root.dataset.leaving = 'yes';
        film.leave(() => location.assign(door.href));
      }
    }, { signal });
    // Coming back with the browser's Back button: close the door again.
    addEventListener('pageshow', (e) => { if (e.persisted) { delete root.dataset.leaving; film?.back(); } }, { signal });

    return () => { gone = true; events.abort(); film?.stop(); };
  }, []);

  return <canvas ref={ref} className="ld-stage" aria-hidden="true" />;
}
