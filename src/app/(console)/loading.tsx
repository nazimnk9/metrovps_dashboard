export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" role="status" aria-label="Loading" aria-busy="true">
      <div className="space-y-2">
        <div className="h-3 w-32 rounded-full bg-panel" />
        <div className="h-9 w-64 max-w-full rounded-2xl bg-panel" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-[1.5rem] bg-panel" />)}
      </div>
      <div className="h-64 rounded-[1.5rem] bg-panel" />
    </div>
  );
}
