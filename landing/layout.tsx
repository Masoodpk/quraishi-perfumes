import type { Metadata, Viewport } from 'next';
import { Jost, Marcellus } from 'next/font/google';
import { content } from './content';
import { siteUrl } from './store';
import './landing.css';

const display = Marcellus({ subsets: ['latin'], weight: '400', variable: '--ld-display' });
const text = Jost({ subsets: ['latin'], variable: '--ld-text' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: content.title,
  icons: { icon: [{ url: '/brand/icon-32.png', sizes: '32x32' }, { url: '/brand/icon-512.png', sizes: '512x512' }], apple: '/brand/icon-180.png' },
  openGraph: { siteName: content.title, type: 'website', locale: 'en_IN', images: [{ url: '/brand/share.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#000000', viewportFit: 'cover' };

/** The landing page has its own html document, fonts and styles. It shares none of these with the store. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <noscript><style>{'.ld-part--bottle{background:url(/landing/still-0.webp) center/cover}'}</style></noscript>
      </body>
    </html>
  );
}
