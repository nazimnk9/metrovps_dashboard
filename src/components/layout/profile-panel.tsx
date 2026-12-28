"use client";
import { Taka } from "@/components/ui/taka";
import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { button, cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { logout } from "@/features/auth/actions";
import { toggleTheme } from "@/features/settings/actions";
import type { User } from "@/lib/types";
import { NAV } from "./nav";

export interface Summary { servers: number; online: number; tickets: number; due: number; balance: number; b2bBalance: number; twoFactor: boolean }

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export function Avatar({ name, className = "size-11 text-sm" }: { name: string; className?: string }) {
  return (
    <span className={cx("relative grid shrink-0 place-items-center rounded-full bg-linear-to-br from-brand to-brand-sky font-display font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/.35)]", className)}>
      {initials(name)}
      <span className="absolute bottom-0 right-0 size-1/4 rounded-full border-2 border-panel bg-ok" />
    </span>
  );
}

/** Slide-over with the account at a glance. A native dialog gives focus trapping and Esc. */
export function ProfilePanel({ open, onClose, user, summary }: { open: boolean; onClose: () => void; user: User; summary: Summary }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const stats: { label: string; value: React.ReactNode; href: Route }[] = [
    { label: "Online", value: `${summary.online}/${summary.servers}`, href: "/servers" },
    { label: "Tickets", value: summary.tickets, href: "/support" },
    { label: "Due", value: <Taka value={summary.due} />, href: "/billing" },
  ];
  const links = NAV.filter((n) => ["/settings", "/settings/password", "/billing/add-funds", "/security/2fa"].includes(n.href));

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} aria-label="Your profile"
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(24rem,100vw)] overflow-y-auto border-l border-line bg-panel p-0 text-fg shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm open:animate-slide">
      <div className="relative h-36 overflow-hidden brand-hero">
        <span aria-hidden className="absolute inset-0 hero-grid opacity-70" />
        <span aria-hidden className="absolute -right-10 -top-16 size-44 rounded-full border-[22px] border-white/10" />
        <button onClick={onClose} aria-label="Close profile" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/15 text-white transition duration-300 hover:rotate-90 hover:bg-white/25">
          <Icon d={ICONS.close} className="size-4" />
        </button>
        <p className="hud absolute bottom-4 left-6 text-[10px] font-semibold text-white/70">Account overview</p>
      </div>
      <div className="stagger -mt-12 space-y-5 px-6 pb-8">
        <div className="text-center">
          <Avatar name={user.name} className="mx-auto size-24 border-4 border-panel text-2xl shadow-xl" />
          <h2 className="mt-3 break-words text-xl font-extrabold">{user.name}</h2>
          <p className="break-all text-sm text-mut">{user.email}</p>
          <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"><Taka value={summary.balance} className="text-lg text-accent" /><span className="inline-flex items-center gap-1 text-sm font-medium text-mut">B2B <Taka value={summary.b2bBalance} className="text-base" /></span></p>
          <span className="mt-2 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent ring-1 ring-accent/20">Demo account</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} onClick={onClose} className="rounded-2xl border border-line bg-raise/60 px-1 py-3 text-center transition duration-200 hover:-translate-y-1 hover:border-accent/40 hover:bg-raise">
              <span className="block font-display text-lg font-bold">{s.value}</span>
              <span className="text-xs text-mut">{s.label}</span>
            </Link>
          ))}
        </div>
        <ul className="space-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={onClose} className="group flex items-center gap-3 rounded-2xl p-3 text-sm font-bold transition hover:bg-raise">
                <span className="grid size-9 place-items-center rounded-xl bg-accent/10 text-accent"><Icon d={l.icon} className="size-[18px]" /></span>
                {l.label}
                <Icon d={ICONS.chevron} className="ml-auto size-4 text-mut transition group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
        <form action={toggleTheme}>
          <button className="flex w-full items-center gap-3 rounded-2xl p-3 text-sm font-bold transition hover:bg-raise">
            <span className="grid size-9 place-items-center rounded-xl bg-accent/10 text-accent"><Icon d={ICONS.moon} className="size-[18px]" /></span>
            Dark mode
            <span className="ml-auto flex h-6 w-11 rounded-full bg-line p-0.5 transition dark:bg-brand">
              <span className="size-5 rounded-full bg-white shadow transition-transform dark:translate-x-5" />
            </span>
          </button>
        </form>
        <form action={logout}>
          <button className={cx(button("danger"), "w-full")}><Icon d={ICONS.logout} className="size-4" />Sign out</button>
        </form>
      </div>
    </dialog>
  );
}
