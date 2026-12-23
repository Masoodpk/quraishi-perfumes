import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="qp-main">
      <div className="qp-container qp-narrow">
        <header className="qp-pagehead qp-pagehead--center">
          <p className="qp-eyebrow">404</p>
          <h1 className="qp-pagehead__title">This page could not be found</h1>
          <p>The page may have moved. Our perfumes are still here.</p>
          <p><Link className="qp-btn qp-btn--dark" href="/shop">Browse perfumes</Link></p>
        </header>
      </div>
    </main>
  );
}
