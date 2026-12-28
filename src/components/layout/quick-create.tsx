"use client";
import { T } from "@/components/i18n";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { button } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { icon } from "./nav";

const ITEMS: [Route, string][] = [["/deploy", "Cloud server"], ["/volumes", "Storage volume"], ["/firewalls", "Firewall"], ["/cloud/databases" as Route, "Database"], ["/cloud/load-balancers" as Route, "Load balancer"], ["/cloud/kubernetes" as Route, "Kubernetes cluster"], ["/domains/register", "Domain"], ["/dns", "DNS zone"], ["/support/new", "Support ticket"]];

export function QuickCreate() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative max-sm:hidden" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={`${button()} h-11!`}><Icon d={ICONS.plus} className="size-4" /> <T>Create</T></button>
      {open && (
        <ul className="absolute right-0 top-13 z-30 w-56 animate-pop rounded-2xl bg-panel p-2 shadow-lift ring-1 ring-line">
          {ITEMS.map(([href, label]) => (
            <li key={href}><Link href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-raise"><Icon d={icon(href)} className="size-4 text-accent" /><T>{label}</T></Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
