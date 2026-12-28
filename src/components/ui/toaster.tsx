"use client";
import { useT } from "@/components/i18n";
import { useEffect, useState } from "react";
import { Icon, ICONS } from "./icon";

/** Success messages live outside the form, so they survive when the form itself goes away. */
export const toast = (message: string) => window.dispatchEvent(new CustomEvent("toast", { detail: message }));

export function Toaster() {
  const t = useT();
  const [item, setItem] = useState<{ id: number; message: string } | null>(null);
  useEffect(() => {
    const show = (e: Event) => setItem({ id: Date.now(), message: (e as CustomEvent<string>).detail });
    window.addEventListener("toast", show);
    return () => window.removeEventListener("toast", show);
  }, []);
  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), 4000);
    return () => clearTimeout(timer);
  }, [item]);

  if (!item) return null;
  return (
    <div key={item.id} role="status" className="fixed inset-x-4 top-4 z-50 animate-toast overflow-hidden rounded-2xl bg-panel ring-1 ring-line shadow-lift sm:left-auto sm:w-80 ">
      <div className="flex items-center gap-3 p-3.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok/10 text-ok"><Icon d={ICONS.check} className="size-4" /></span>
        <p className="flex-1 text-sm font-medium text-fg">{t(item.message)}</p>
        <button type="button" onClick={() => setItem(null)} aria-label="Dismiss" className="text-mut hover:text-fg">✕</button>
      </div>
      <span className="block h-0.5 origin-left animate-timer bg-ok" />
    </div>
  );
}
