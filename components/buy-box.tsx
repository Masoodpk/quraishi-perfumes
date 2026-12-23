'use client';
import { useRef, useState } from 'react';
import { addToCart } from '@/lib/cart';
import { inStock, rupees, sizePrice } from '@/lib/pricing';
import type { Size } from '@/lib/types';
import { productMessage, waUrl } from '@/lib/whatsapp';
import { Price } from './bits';
import { Icon } from './icon';
import { Quantity } from './quantity';
import { toast } from './toast';
import { useOrderBar } from './use-order-bar';

type Props = { id: string; name: string; url: string; sizes: Size[]; number: string; greeting: string; fallbackHref: string; trust: string[] };

export function BuyBox({ id, name, url, sizes, number, greeting, fallbackHref, trust }: Props) {
  const [chosen, setChosen] = useState(sizes.length === 1 ? sizes[0].id : '');
  const [qty, setQty] = useState(1);
  const swatches = useRef<HTMLDivElement>(null);
  const { target, on } = useOrderBar<HTMLAnchorElement>();

  const size = sizes.find((s) => s.id === chosen);
  const available = sizes.some(inStock);
  const shown = size ? [size] : sizes;

  const askForSize = () => {
    toast('Please choose a size first.');
    swatches.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    swatches.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({ preventScroll: true });
  };

  // The link is completed just before the browser follows it, so WhatsApp opens as a normal link.
  const order = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!size) {
      e.preventDefault();
      askForSize();
      return;
    }
    e.currentTarget.href = waUrl(number, productMessage({ greeting, name, size: size.label, price: rupees(sizePrice(size)), qty, url }));
  };

  const add = () => {
    if (!size) return askForSize();
    addToCart(id, size.id, qty, size.stock);
    toast('Added to your cart', true);
  };

  const share = (e: React.MouseEvent) => {
    if (!navigator.share) return;
    e.preventDefault();
    navigator.share({ title: name, url }).catch(() => {});
  };

  const stockText = !available || (size && !inStock(size))
    ? 'Out of stock'
    : size?.stock && size.stock <= 5 ? `Only ${size.stock} left in stock` : 'In stock';

  const waButton = (className: string, ref?: React.Ref<HTMLAnchorElement>) => (
    <a ref={ref} className={`qp-btn qp-btn--wa ${className}`} href={fallbackHref} target="_blank" rel="noopener" onClick={available ? order : undefined}>
      <Icon name="whatsapp" /><span>{available ? 'Order via WhatsApp' : 'Ask on WhatsApp'}</span>
    </a>
  );

  return (
    <>
      <div className="qp-product__price"><p className="price"><Price sizes={shown} /></p></div>
      <p className={`qp-product__stock ${stockText === 'Out of stock' ? 'is-out' : 'is-in'}`} aria-live="polite">{stockText}</p>

      <div className="qp-buy">
        {sizes.length > 1 && (
          <div>
            <p className="qp-sizelabel" id="size-label">Size</p>
            <div className="qp-swatches" role="group" aria-labelledby="size-label" ref={swatches}>
              {sizes.map((s) => (
                <button
                  key={s.id} type="button" disabled={!inStock(s)} aria-pressed={s.id === chosen}
                  className={`qp-swatch${s.id === chosen ? ' is-on' : ''}`}
                  onClick={() => {
                    setChosen(s.id);
                    setQty((q) => Math.min(q, s.stock ?? q));
                  }}
                >
                  <span className="qp-swatch__name">{s.label}</span>
                  <span className="qp-swatch__price">{inStock(s) ? rupees(sizePrice(s)) : 'Sold out'}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {available && (
          <div className="qp-buy__row">
            <Quantity value={qty} stock={size?.stock ?? null} onChange={setQty} />
            <button type="button" className="qp-btn qp-btn--outline" onClick={add}>Add to cart</button>
          </div>
        )}
        {waButton('qp-btn--block', target)}
        {trust.length > 0 && (
          <ul className="qp-trust">{trust.map((t) => <li key={t}><Icon name="check" size={16} /><span>{t}</span></li>)}</ul>
        )}
        <p className="qp-buy__help">
          {available
            ? 'WhatsApp opens with your order written out. Send the message to place it. No account or online payment needed.'
            : 'This perfume is sold out for now. Message us to ask when it will be back.'}
        </p>
        <a className="qp-share" href={`https://wa.me/?text=${encodeURIComponent(`${name} ${url}`)}`} target="_blank" rel="noopener" onClick={share}>
          <Icon name="share" size={18} /><span>Share this perfume</span>
        </a>
      </div>

      <div className={`qp-sticky${on ? ' is-on' : ''}`} inert={!on}>
        <div className="qp-sticky__info">
          <span className="qp-sticky__name">{name}</span>
          <span className="qp-sticky__price"><Price sizes={shown} /></span>
        </div>
        {waButton('qp-btn--sm')}
      </div>
    </>
  );
}
