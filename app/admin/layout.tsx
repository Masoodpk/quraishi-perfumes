import type { Metadata } from 'next';
import { Document, storeMetadata, storeViewport } from '@/components/document';
import { SITE_NAME } from '@/lib/site';
import './admin.css';

export const metadata: Metadata = { ...storeMetadata, title: { absolute: `Shop admin | ${SITE_NAME}` }, robots: { index: false, follow: false } };

export const viewport = storeViewport;

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <Document><div className="ad">{children}</div></Document>;
}
