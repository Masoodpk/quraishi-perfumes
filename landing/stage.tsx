'use client';

import { useEffect, useRef } from 'react';
import type { Scene } from './scene/scene';

/**
 * The canvas behind the page. The 3D code is loaded after the text is readable.
 * Visitors who ask for less motion, and devices without 3D, get the photo version.
 */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = canvas.closest<HTMLElement>('.ld')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const { signal } = events;
    let scene: Scene | null = null;
    let gone = false;
    const plain = () => { root.dataset.mode = 'photo'; root.dataset.tone = 'dark'; };

    if (calm.matches) plain();
    else {
      import('./scene/scene')
        .then(({ createScene }) => createScene(canvas, root))
        .then((s) => { if (gone) s.stop(); else { scene = s; root.dataset.mode = 'scene'; } })
        .catch((e) => { console.warn('3D is not available here, showing the photo version.', e); if (!gone) plain(); });
    }
    calm.addEventListener('change', () => { if (calm.matches) { scene?.stop(); scene = null; plain(); } }, { signal });
    canvas.addEventListener('scenelost', () => { scene = null; plain(); }, { signal });

    root.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      if (el.closest('[data-spray]')) scene?.spray();
      const door = el.closest<HTMLAnchorElement>('[data-door]');
      if (door && scene && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        root.dataset.leaving = 'yes';
        scene.open(() => location.assign(door.href));
      }
    }, { signal });
    // Coming back with the browser's Back button: close the door again.
    addEventListener('pageshow', (e) => { if (e.persisted) { delete root.dataset.leaving; scene?.close(); } }, { signal });

    // Perfume photos lean towards the pointer.
    root.addEventListener('pointermove', (e) => {
      const card = e.pointerType === 'mouse' && (e.target as HTMLElement).closest<HTMLElement>('.ld-part--perfumes li a');
      if (!card || !scene) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--lean-x', (((e.clientX - box.left) / box.width - 0.5) * 2).toFixed(2));
      card.style.setProperty('--lean-y', (((e.clientY - box.top) / box.height - 0.5) * 2).toFixed(2));
    }, { signal, passive: true });

    return () => { gone = true; events.abort(); scene?.stop(); };
  }, []);

  return <canvas ref={ref} className="ld-stage" aria-hidden="true" />;
}
