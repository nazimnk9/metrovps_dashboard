export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" role="status" aria-label="Loading" aria-busy="true">
      <div className="space-y-2.5">
        <div className="h-3 w-24 rounded bg-line" />
        <div className="h-7 w-56 max-w-full rounded bg-line" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-xl border border-line bg-panel" />)}
      </div>
      <div className="h-64 rounded-xl border border-line bg-panel" />
    </div>
  );
}
