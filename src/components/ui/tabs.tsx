"use client";
import { T } from "@/components/i18n";
import { useId, useRef, useState } from "react";
import { cx } from ".";

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  function onKey(e: React.KeyboardEvent, i: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : tabs.length - 1;
    setActive(next);
    refs.current[next]?.focus();
  }
  return (
    <>
      <div role="tablist" className="glass no-scrollbar mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl p-1.5">
        {tabs.map((t, i) => (
          <button key={t.label} ref={(el) => { refs.current[i] = el; }} id={`${id}tab-${i}`} type="button" role="tab" aria-selected={i === active} aria-controls={`${id}panel-${i}`} tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}
            className={cx("whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors", i === active ? "bg-accent text-accent-fg" : "text-mut hover:bg-raise hover:text-fg")}>
            <T>{t.label}</T>
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${id}panel-${i}`} role="tabpanel" aria-labelledby={`${id}tab-${i}`} hidden={i !== active} className="animate-rise">{t.content}</div>
      ))}
    </>
  );
}
