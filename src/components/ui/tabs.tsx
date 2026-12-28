"use client";
import { useState } from "react";
import { cx } from ".";

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <>
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t, i) => (
          <button key={t.label} role="tab" aria-selected={i === active} onClick={() => setActive(i)}
            className={cx("rounded-2xl px-4 py-2 text-sm font-bold transition", i === active ? "bg-linear-to-r from-brand to-brand-sky text-white shadow-lg shadow-brand/30" : "glass text-mut hover:text-accent")}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => <div key={t.label} role="tabpanel" hidden={i !== active} className="animate-rise">{t.content}</div>)}
    </>
  );
}
