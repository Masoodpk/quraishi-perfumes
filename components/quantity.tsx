'use client';
import { MAX_QTY } from '@/lib/cart';

export function Quantity({ value, stock, onChange, label = 'Quantity' }: { value: number; stock: number | null; onChange: (n: number) => void; label?: string }) {
  const max = Math.min(stock ?? MAX_QTY, MAX_QTY);
  const set = (n: number) => onChange(Math.min(max, Math.max(1, Number.isFinite(n) ? Math.trunc(n) : 1)));
  return (
    <div className="quantity">
      <button type="button" className="qp-qty__btn" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => set(value - 1)}>−</button>
      <input className="qty" type="number" inputMode="numeric" min={1} max={max} value={value} aria-label={label} onChange={(e) => set(Number(e.target.value))} onFocus={(e) => e.target.select()} />
      <button type="button" className="qp-qty__btn" aria-label="Increase quantity" disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}
