"use client";
import { T } from "@/components/i18n";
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
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true" aria-label={`Notifications, ${alerts.length} new`} className={cx(iconButton, "relative", open && "border-line-strong text-fg")}>
        <Icon d={ICONS.bell} />
        {alerts.length > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-[1.1rem] place-items-center rounded-full bg-bad px-1 text-[10px] font-semibold leading-[1.1rem] text-white ring-2 ring-panel">{alerts.length}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-13 z-30 w-[min(20rem,calc(100vw-2rem))] animate-pop overflow-hidden rounded-xl border border-line bg-panel shadow-lift">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold"><T>Notifications</T></p>
            <span className="text-xs text-mut">{alerts.length} <T>new</T></span>
          </div>
          <ul className="max-h-80 overflow-y-auto p-1.5">
            {alerts.map((a) => (
              <li key={a.text}>
                <Link href={a.href} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm transition-colors hover:bg-raise">
                  <span className="grid size-7 shrink-0 place-items-center rounded-md bg-warn/10 text-warn"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5" className="size-4" /></span>
                  <span className="flex-1 leading-snug">{a.text}</span>
                  <Icon d={ICONS.chevron} className="size-4 text-mut transition-colors group-hover:text-fg" />
                </Link>
              </li>
            ))}
            {!alerts.length && (
              <li className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-mut">
                <span className="grid size-9 place-items-center rounded-full bg-ok/10 text-ok"><Icon d={ICONS.check} className="size-4" /></span>
                <T>You are all caught up.</T>
              </li>
            )}
          </ul>
          <Link href="/notifications" onClick={() => setOpen(false)} className="block border-t border-line py-3 text-center text-sm font-bold text-accent"><T>View all notifications</T></Link>
        </div>
      )}
    </div>
  );
}
