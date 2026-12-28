"use client";
import { useRef, useState } from "react";
import { cx } from ".";

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKey(e: React.KeyboardEvent, i: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : tabs.length - 1;
    setActive(next);
    refs.current[next]?.focus();
  }
  return (
    <>
      <div role="tablist" className="glass mb-4 inline-flex max-w-full flex-wrap gap-1 rounded-2xl p-1.5">
        {tabs.map((t, i) => (
          <button key={t.label} ref={(el) => { refs.current[i] = el; }} id={`tab-${i}`} type="button" role="tab" aria-selected={i === active} aria-controls={`panel-${i}`} tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}
            className={cx("rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200", i === active ? "bg-linear-to-r from-brand to-brand-sky text-white shadow-[0_10px_20px_-10px_#0061ff]" : "text-mut hover:text-accent")}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`panel-${i}`} role="tabpanel" aria-labelledby={`tab-${i}`} hidden={i !== active} className="animate-rise">{t.content}</div>
      ))}
    </>
  );
}
