import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { SITE_NAME, siteUrl } from '@/lib/site';
import '@/app/shop.css';
import '@/app/extra.css';
import '@/app/home.css';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-sans', display: 'swap' });

/** Page defaults for the store and the admin. The landing page has its own, in app/(landing). */
export const storeMetadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} | Luxury perfumes and attars`, template: `%s | ${SITE_NAME}` },
  icons: { icon: [{ url: '/brand/icon-32.png', sizes: '32x32' }, { url: '/brand/icon-512.png', sizes: '512x512' }], apple: '/brand/icon-180.png' },
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_IN', images: [{ url: '/brand/share.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export const storeViewport: Viewport = { themeColor: '#0c0b0a', viewportFit: 'cover' };

/** The html document around every store and admin page. */
export function Document({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
