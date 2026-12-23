'use client';

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return <div className="ad-card"><h1>This did not load</h1><p>Check your internet connection. If the shop has been quiet for a while, open supabase.com and make sure the project is not paused.</p><button className="qp-btn qp-btn--dark" onClick={reset}>Try again</button></div>;
}
