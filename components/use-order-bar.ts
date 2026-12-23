'use client';
import { useEffect, useRef, useState } from 'react';

/** Phones: show the bottom bar whenever the real order button is off screen. */
export function useOrderBar<T extends HTMLElement>() {
  const target = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!target.current) return;
    const io = new IntersectionObserver(([e]) => {
      setOn(!e.isIntersecting);
      document.body.classList.toggle('qp-has-sticky', !e.isIntersecting);
    }, { rootMargin: '0px 0px -80px 0px' });
    io.observe(target.current);
    return () => {
      io.disconnect();
      document.body.classList.remove('qp-has-sticky');
    };
  }, []);
  return { target, on };
}
