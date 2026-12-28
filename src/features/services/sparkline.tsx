export function Sparkline({ values, className = "h-14" }: { values: number[]; className?: string }) {
  // Keep 4 units of padding on each side so the end dot is never clipped by the viewBox.
  const step = 232 / Math.max(values.length - 1, 1);
  const at = (v: number, i: number) => [4 + i * step, 56 - (Math.min(Math.max(v, 0), 100) / 100) * 52] as const;
  const line = values.map((v, i) => { const [x, y] = at(v, i); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
  const [cx, cy] = at(values.at(-1) ?? 0, values.length - 1);
  return (
    <svg viewBox="0 0 240 56" preserveAspectRatio="none" className={`w-full text-accent ${className}`} role="img" aria-label={`CPU load trend, latest ${values.at(-1)}%`}>
      {[14, 28, 42].map((y) => <line key={y} x1="0" x2="240" y1={y} y2={y} strokeDasharray="3 5" strokeWidth="1" vectorEffect="non-scaling-stroke" className="stroke-line" />)}
      <path d={`${line}L236 56L4 56Z`} fill="currentColor" opacity=".12" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="animate-draw" />
      <circle cx={cx} cy={cy} r="3" fill="currentColor" />
    </svg>
  );
}
