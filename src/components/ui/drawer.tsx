"use client";
import { T } from "@/components/i18n";
import { useEffect, useRef } from "react";
import { button } from ".";
import { Icon, ICONS } from "./icon";

/** Button that opens a right-hand sheet. It closes itself after a successful save unless `keepOpen`. */
export function Drawer({ label, title, note, variant, icon, keepOpen, small, children }: {
  label: string; title?: string; note?: string; variant?: "primary" | "ghost" | "danger"; icon?: string; keepOpen?: boolean; small?: boolean; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (keepOpen) return;
    const close = () => ref.current?.close();
    window.addEventListener("toast", close);
    return () => window.removeEventListener("toast", close);
  }, [keepOpen]);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={`${button(variant)} ${small ? "h-8! px-3! text-xs!" : ""}`}>
        {icon && <Icon d={icon} className="size-4" />}<T>{label}</T>
      </button>
      <dialog ref={ref} aria-label={title ?? label} onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="m-0 ml-auto h-dvh max-h-dvh w-[min(32rem,100vw)] rounded-l-3xl bg-panel p-0 text-left font-normal text-fg shadow-lift backdrop:bg-ink/60 backdrop:backdrop-blur-sm open:animate-slide">
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight"><T>{title ?? label}</T></h2>
            {note && <p className="mt-1 text-sm text-mut"><T>{note}</T></p>}
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full bg-raise text-mut hover:text-fg"><Icon d={ICONS.close} className="size-4" /></button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </dialog>
    </>
  );
}
