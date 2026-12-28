"use client";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { iconButton } from "./theme-button";

export interface Alert { text: string; href: Route }

export function Notifications({ alerts }: { alerts: Alert[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative max-[419px]:hidden" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true" aria-label={`Notifications, ${alerts.length} new`} className={cx(iconButton, "relative", open && "border-accent/60 text-accent")}>
        <Icon d={ICONS.bell} />
        {alerts.length > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-panel">{alerts.length}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-13 z-30 w-[min(20rem,calc(100vw-2rem))] animate-pop overflow-hidden rounded-2xl border border-line bg-panel shadow-lift">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-bold">Notifications</p>
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-bold text-accent">{alerts.length} new</span>
          </div>
          <ul className="max-h-80 overflow-y-auto p-1.5">
            {alerts.map((a) => (
              <li key={a.text}>
                <Link href={a.href} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition hover:bg-raise">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-warn/12 text-warn"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5" className="size-4" /></span>
                  <span className="flex-1 leading-snug">{a.text}</span>
                  <Icon d={ICONS.chevron} className="size-4 text-mut transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
              </li>
            ))}
            {!alerts.length && (
              <li className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-mut">
                <span className="grid size-11 place-items-center rounded-full bg-ok/12 text-ok"><Icon d={ICONS.check} /></span>
                You are all caught up.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
