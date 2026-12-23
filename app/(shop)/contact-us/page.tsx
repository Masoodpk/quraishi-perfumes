import type { Metadata } from 'next';
import { Socials, WaLink } from '@/components/bits';
import { Icon, type IconName } from '@/components/icon';
import { getShop } from '@/lib/shop';
import { waUrl } from '@/lib/whatsapp';

export const metadata: Metadata = { title: 'Contact Us', description: 'Message Quraishi Perfumes on WhatsApp to order, ask about a fragrance or check availability.', alternates: { canonical: '/contact-us' } };

export default async function Contact() {
  const { settings: s } = await getShop();
  const number = s.wa_number.replace(/\D+/g, '');
  const rows: [IconName, string, string, string?][] = [
    ['whatsapp', 'WhatsApp', number && `+${number}`, waUrl(number, s.wa_general)],
    ['phone', 'Phone', s.phone, `tel:${s.phone.replace(/[^\d+]/g, '')}`],
    ['mail', 'Email', s.email, `mailto:${s.email}`],
    ['pin', 'Address', s.address],
    ['clock', 'Business hours', s.hours],
  ];
  const filled = rows.filter((r) => r[2]);
  return (
    <main id="main" className="qp-main">
      <div className="qp-container">
        <header className="qp-pagehead qp-pagehead--center"><p className="qp-eyebrow">We are here to help</p><h1 className="qp-pagehead__title">Contact Us</h1></header>
        <div className="qp-contact">
          <div className="qp-contact__card">
            <h2 className="qp-display">Message us on WhatsApp</h2>
            <p>The quickest way to order, ask about a fragrance or check availability.</p>
            <WaLink settings={s} className="qp-btn qp-btn--wa" />
            <Socials settings={s} />
          </div>
          {filled.length > 0 && (
            <ul className="qp-contact__list">
              {filled.map(([icon, label, value, href]) => (
                <li key={label}>
                  <Icon name={icon} size={22} />
                  <div><h3>{label}</h3>{href ? <a href={href} {...(icon === 'whatsapp' ? { target: '_blank', rel: 'noopener' } : {})}>{value}</a> : <p className="qp-lines">{value}</p>}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
