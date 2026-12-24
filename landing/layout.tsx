import type { Metadata, Viewport } from 'next';
import { Amiri, Bodoni_Moda, Manrope } from 'next/font/google';
import { content } from './content';
import { siteUrl } from './store';
import './landing.css';

const display = Bodoni_Moda({ subsets: ['latin'], axes: ['opsz'], variable: '--ld-display' });
const text = Manrope({ subsets: ['latin'], variable: '--ld-text' });
const arabic = Amiri({ subsets: ['arabic'], weight: '400', variable: '--ld-arabic', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: content.title,
  icons: { icon: [{ url: '/brand/icon-32.png', sizes: '32x32' }, { url: '/brand/icon-512.png', sizes: '512x512' }], apple: '/brand/icon-180.png' },
  openGraph: { siteName: content.title, type: 'website', locale: 'en_IN', images: [{ url: '/brand/share.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#10100f', viewportFit: 'cover' };

/** Decides before the first paint: the film for most visitors, still photos for those who asked for less motion. */
const CHOOSE = "if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.WebGL2RenderingContext)document.documentElement.dataset.film=''";

/** The landing page has its own html document, fonts and styles. It shares none of these with the store. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable} ${arabic.variable}`} suppressHydrationWarning>
      {/* Browser extensions add their own marks to these two tags. That is not an error of the page. */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: CHOOSE }} />
        {children}
      </body>
    </html>
  );
}
