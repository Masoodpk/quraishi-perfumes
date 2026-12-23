/** Shown the moment a tab is tapped, while the page is fetched. */
export default function Loading() {
  return (
    <div className="ad-loading" role="status">
      <span className="screen-reader-text">Loading…</span>
      <i /><i /><i /><i />
    </div>
  );
}
