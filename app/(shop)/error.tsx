'use client';

export default function ShopError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="qp-main">
      <div className="qp-container qp-narrow">
        <header className="qp-pagehead qp-pagehead--center">
          <h1 className="qp-pagehead__title">Something went wrong</h1>
          <p>Please try again in a moment.</p>
          <p><button type="button" className="qp-btn qp-btn--dark" onClick={reset}>Try again</button></p>
        </header>
      </div>
    </main>
  );
}
