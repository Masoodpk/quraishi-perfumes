import { notFound } from 'next/navigation';

/** Any address that no other page answers shows the store's "not found" page. */
export default function Missing() {
  notFound();
}
