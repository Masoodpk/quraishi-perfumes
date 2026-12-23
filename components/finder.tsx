'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { imageUrl } from '@/lib/images';
import { rupees } from '@/lib/pricing';
import { waUrl } from '@/lib/whatsapp';
import { Icon } from './icon';

export type FinderItem = { slug: string; name: string; brand: string; gender: string; family: string; price: number; image: string };
type Option = { label: string; hint?: string };

const QUESTIONS: { key: 'who' | 'style' | 'budget'; ask: string; options: Option[] }[] = [
  { key: 'who', ask: 'Who will wear it?', options: [{ label: 'Him' }, { label: 'Her' }, { label: 'Anyone' }] },
  {
    key: 'style', ask: 'Which feels most like them?',
    options: [
      { label: 'Fresh', hint: 'Citrus, sea air, clean' },
      { label: 'Woody', hint: 'Cedar, spice, depth' },
      { label: 'Floral', hint: 'Rose, jasmine, soft musk' },
      { label: 'Warm', hint: 'Amber, vanilla, sweetness' },
    ],
  },
  { key: 'budget', ask: 'What would you like to spend?', options: [{ label: 'Under ₹1,500' }, { label: 'Under ₹3,000' }, { label: 'No limit' }] },
];
const FAMILIES: Record<string, string[]> = { Fresh: ['Fresh', 'Citrus', 'Aquatic'], Woody: ['Woody', 'Spicy'], Floral: ['Floral', 'Musk'], Warm: ['Oriental', 'Sweet'] };
const LIMIT: Record<string, number> = { 'Under ₹1,500': 1500, 'Under ₹3,000': 3000 };
type Answers = Partial<Record<'who' | 'style' | 'budget', string>>;

function match(items: FinderItem[], a: Answers) {
  const gender = a.who === 'Him' ? 'Men' : a.who === 'Her' ? 'Women' : '';
  const fits = items.filter((p) => (!gender || !p.gender || p.gender === gender || p.gender === 'Unisex') && p.price <= (LIMIT[a.budget ?? ''] ?? Infinity));
  const exact = fits.filter((p) => FAMILIES[a.style ?? '']?.includes(p.family));
  return { exact: exact.length > 0, list: (exact.length ? exact : fits).slice(0, 3) };
}

/** Three quick questions, then real perfumes from the shop, or a WhatsApp message with the answers already written. */
export function Finder({ items, heading, text, number, greeting }: { items: FinderItem[]; heading: string; text: string; number: string; greeting: string }) {
  const [a, setA] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const done = step === QUESTIONS.length;
  const q = QUESTIONS[step];
  const { exact, list } = match(items, a);
  const message = [greeting, '', 'Please help me choose a perfume.', '', `For: ${a.who}`, `Style: ${a.style}`, `Budget: ${a.budget}`].join('\n');

  const move = (to: number) => {
    setStep(to);
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="qp-finder">
      <div className="qp-finder__intro">
        <h2 className="qp-display">{heading}</h2>
        {text && <p className="qp-lede">{text}</p>}
        <ol className="qp-finder__steps" aria-label="Your answers">
          {QUESTIONS.map((x, i) => (
            <li key={x.key} className={i < step ? 'is-done' : i === step ? 'is-now' : ''}>
              {i < step ? <button type="button" aria-label={`Change answer: ${a[x.key]}`} onClick={() => move(i)}>{a[x.key]}</button> : <i />}
            </li>
          ))}
        </ol>
      </div>
      <div className="qp-finder__panel" key={step}>
        {!done ? (
          <>
            <h3 ref={title} tabIndex={-1}>{q.ask}</h3>
            <ul className="qp-finder__options">
              {q.options.map((o) => (
                <li key={o.label}>
                  <button type="button" onClick={() => { setA({ ...a, [q.key]: o.label }); move(step + 1); }}>
                    <span>{o.label}{o.hint && <small>{o.hint}</small>}</span><Icon name="arrow" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3 ref={title} tabIndex={-1}>{!list.length ? 'Let us find it for you' : exact ? 'We think you will love' : 'The closest we have'}</h3>
            {list.length > 0 ? (
              <ul className="qp-finder__results">
                {list.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/product/${p.slug}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <span className="qp-thumb">{p.image && <img src={imageUrl(p.image, 600)} alt="" loading="lazy" />}</span>
                      <span><strong>{p.name}</strong><small>{[p.brand, p.family].filter(Boolean).join(', ')}</small></span>
                      <span>{rupees(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="qp-lede">Nothing on the site matches all three answers today. Send them to us and we will suggest something personally.</p>}
            <div className="qp-finder__end">
              <a className="qp-btn qp-btn--wa" href={waUrl(number, message)} target="_blank" rel="noopener"><Icon name="whatsapp" /><span>Ask for advice</span></a>
              <button type="button" className="qp-textbtn" onClick={() => { setA({}); move(0); }}>Start again</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
