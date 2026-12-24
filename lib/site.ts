export const SITE_NAME = 'Quraishi Perfumes';

/** The store's own front page. The address "/" belongs to the landing page (see landing/README.md). */
export const STORE_HOME = '/store';

/** Public address of the site, without a slash at the end. */
export function siteUrl(): string {
  const own = process.env.NEXT_PUBLIC_SITE_URL;
  if (own) return own.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : 'http://localhost:3200';
}
