export default function Loading() {
  return (
    <div className="grid gap-4 sm:grid-cols-3" aria-label="Loading">
      {[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-panel" />)}
    </div>
  );
}
