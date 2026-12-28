"use client";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/components/ui";
import { Icon } from "@/components/ui/icon";
import { iconButton } from "./theme-button";

export interface Alert { text: string; href: Route }

export function Notifications({ alerts }: { alerts: Alert[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative max-[419px]:hidden" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Notifications, ${alerts.length} new`} className={cx(iconButton, "relative")}>
        <Icon d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" />
        {alerts.length > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-bad text-xs font-bold text-white">{alerts.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-72 animate-pop rounded-2xl border border-line bg-panel p-2 shadow-lift">
          {alerts.map((a) => <Link key={a.text} href={a.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-raise">{a.text}</Link>)}
          {!alerts.length && <p className="px-3 py-2.5 text-sm text-mut">You are all caught up.</p>}
        </div>
      )}
    </div>
  );
}
