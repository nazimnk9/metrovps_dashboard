"use client";
import { useState } from "react";
import { cx } from "@/components/ui";
import { ColumnChart } from "@/components/ui/chart";
import { useT } from "@/components/i18n";

const RANGES = [["24h", "24 hours", 24, "h"], ["7d", "7 days", 28, "d"], ["30d", "30 days", 30, "d"]] as const;

/** Sample history: the same server and range always draw the same columns, ending at the current value. */
function series(seed: string, end: number, points: number) {
  let n = [...seed].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
  const values = Array.from({ length: points - 1 }, () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return Math.min(100, Math.max(2, end + (n % 37) - 18));
  });
  return [...values, end];
}

export function UsageHistory({ seed, cpu, ram, traffic }: { seed: string; cpu: number; ram: number; traffic: number }) {
  const [range, setRange] = useState<(typeof RANGES)[number][0]>("24h");
  const t = useT();
  const [, , points] = RANGES.find((r) => r[0] === range)!;
  const metrics = [["CPU", cpu], ["Memory", ram], ["Traffic", traffic]] as const;
  // How long ago each column was, newest on the right.
  const ago = (i: number) => {
    const back = points - 1 - i;
    if (!back) return "now";
    return range === "24h" ? `-${back}h` : range === "7d" ? `-${+(back / 4).toFixed(1)}d` : `-${back}d`;
  };
  return (
    <div>
      <div className="mb-4 inline-flex gap-1 rounded-lg bg-raise p-1">
        {RANGES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)} className={cx("rounded-md px-3.5 py-1.5 text-xs font-bold", range === id ? "bg-accent text-accent-fg" : "text-mut hover:text-fg")}>{t(label)}</button>
        ))}
      </div>
      <div className="grid gap-6">
        {metrics.map(([label, value]) => (
          <ColumnChart key={label} title={t(label)} max={100} suffix="%" height={130} data={series(`${seed}${label}${range}`, value, points).map((v, i) => ({ label: ago(i), value: v }))} />
        ))}
      </div>
    </div>
  );
}
