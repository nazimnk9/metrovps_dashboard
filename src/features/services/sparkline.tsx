export function Sparkline({ values, className = "h-14" }: { values: number[]; className?: string }) {
  const step = 240 / (values.length - 1);
  const line = values.map((v, i) => `${i ? "L" : "M"}${i * step} ${54 - v * 0.5}`).join("");
  return (
    <svg viewBox="0 0 240 56" preserveAspectRatio="none" className={`w-full animate-draw text-accent ${className}`} role="img" aria-label={`CPU trend, latest ${values.at(-1)}%`}>
      <path d={`${line}L240 56L0 56Z`} fill="currentColor" opacity=".1" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
