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
      <div role="tablist" className="no-scrollbar mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <button key={t.label} ref={(el) => { refs.current[i] = el; }} id={`tab-${i}`} type="button" role="tab" aria-selected={i === active} aria-controls={`panel-${i}`} tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}
            className={cx("whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors",
              i === active ? "border-accent text-fg" : "border-transparent text-mut hover:text-fg")}>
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
