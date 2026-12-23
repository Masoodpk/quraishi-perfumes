'use client';
import { useSyncExternalStore } from 'react';

/** The cart lives in the customer's own browser. Prices are never stored: they are looked up fresh. */
export type CartLine = { product: string; size: string; qty: number };

const KEY = 'quraishi-cart';
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; lines: CartLine[] } = { raw: null, lines: EMPTY };

function read(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cached.lines; // storage blocked (private browsing): keep the cart in memory
  }
  if (raw === cached.raw) return cached.lines;
  let lines = EMPTY;
  try {
    const data: unknown = JSON.parse(raw ?? '[]');
    if (Array.isArray(data)) {
      lines = data.filter(
        (l): l is CartLine => l && typeof l.product === 'string' && typeof l.size === 'string' && Number.isInteger(l.qty) && l.qty > 0,
      );
    }
  } catch {
    // Unreadable cart: start empty.
  }
  cached = { raw, lines };
  return lines;
}

function write(lines: CartLine[]) {
  const raw = JSON.stringify(lines);
  try {
    localStorage.setItem(KEY, raw);
    cached = { raw, lines };
  } catch {
    cached = { raw: null, lines };
  }
  listeners.forEach((fn) => fn());
}

export const MAX_QTY = 99;

export function addToCart(product: string, size: string, qty: number, stock: number | null) {
  const max = Math.min(stock ?? MAX_QTY, MAX_QTY);
  const lines = read();
  const found = lines.find((l) => l.product === product && l.size === size);
  write(
    found
      ? lines.map((l) => (l === found ? { ...l, qty: Math.min(max, l.qty + qty) } : l))
      : [...lines, { product, size, qty: Math.min(max, qty) }],
  );
}

export const setQty = (size: string, qty: number) =>
  write(qty < 1 ? read().filter((l) => l.size !== size) : read().map((l) => (l.size === size ? { ...l, qty } : l)));

export const clearCart = () => write([]);

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener('storage', fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', fn);
  };
}

/** null while the page is still loading, so the server and browser agree on the first paint. */
export const useCart = (): CartLine[] | null => useSyncExternalStore<CartLine[] | null>(subscribe, read, () => null);
