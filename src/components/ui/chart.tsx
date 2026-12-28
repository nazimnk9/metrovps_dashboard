"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n";
import { cx } from ".";

export interface Point { label: string; value: number; tip?: string }

/**
 * Column chart drawn at real pixel size, so corners and text never stretch.
 * One series in the brand blue; hovering or focusing a column reads out its value.
 */
export function ColumnChart({ data, title, max, suffix = "", height = 180 }: { data: Point[]; title: string; max?: number; suffix?: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(160, Math.round(entry!.contentRect.width))));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const top = max ?? niceMax(Math.max(...data.map((d) => d.value), 1));
  const left = 40, bottom = 20, head = 6;
  const plot = height - bottom - head;
  const slot = (width - left) / Math.max(data.length, 1);
  const bar = Math.max(2, Math.min(36, slot - 2));
  const every = Math.max(1, Math.ceil(44 / slot));
  const shown = active ?? data.length - 1;
  const point = data[shown];

  return (
    <div ref={box} className="w-full">
      <p className="mb-2 flex items-baseline justify-between gap-3 text-xs text-mut" aria-live="polite">
        <span>{title}</span>
        {point && <span>{point.tip ?? point.label} · <b className="text-sm tabular-nums text-fg">{point.value.toLocaleString("en-US")}{suffix}</b></span>}
      </p>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}: ${data.map((d) => `${d.tip ?? d.label} ${d.value}${suffix}`).join(", ")}`} onMouseLeave={() => setActive(null)} className="block max-w-full">
        {[0, 0.5, 1].map((f) => {
          const y = head + plot * (1 - f);
          return (
            <g key={f}>
              <line x1={left} x2={width} y1={y} y2={y} className="stroke-line" />
              <text x={left - 6} y={y + 3} textAnchor="end" className="fill-mut text-[10px]">{short(top * f)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = Math.max(d.value ? 2 : 0, (Math.min(d.value, top) / top) * plot);
          const x = left + i * slot + (slot - bar) / 2, y = head + plot - h, r = Math.min(4, bar / 2, h);
          return (
            <g key={i} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
              <rect x={left + i * slot} y={head} width={slot} height={plot} fill="transparent" />
              <path d={`M${x} ${head + plot}V${y + r}q0 ${-r} ${r} ${-r}H${x + bar - r}q${r} 0 ${r} ${r}V${head + plot}Z`} className={cx("transition-[fill]", i === shown ? "fill-accent" : "fill-bar")} />
              {(data.length - 1 - i) % every === 0 && <text x={x + bar / 2} y={height - 5} textAnchor="middle" className="fill-mut text-[10px]">{d.label}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const niceMax = (n: number) => { const step = 10 ** Math.floor(Math.log10(n)); return Math.ceil(n / step) * step; };
const short = (n: number) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${Math.round(n)}`);

/** Segmented gauge: twenty blocks, turning warning then critical as it fills. */
export function Meter({ value, max = 100, label, className = "h-2", neutral }: { value: number; max?: number; label: string; className?: string; neutral?: boolean }) {
  const t = useT();
  const share = max ? Math.min(1, Math.max(0, value / max)) : 0;
  const filled = value > 0 ? Math.max(1, Math.round(share * 20)) : 0;
  const tone = neutral || share < 0.75 ? "fill-accent" : share < 0.9 ? "fill-warn" : "fill-bad";
  return (
    <svg viewBox="0 0 199 8" preserveAspectRatio="none" role="meter" aria-label={t(label)} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cx("block w-full", className)}>
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 10} y="0" width="9" height="8" rx="1" className={i < filled ? tone : "fill-line"} />)}
    </svg>
  );
}
