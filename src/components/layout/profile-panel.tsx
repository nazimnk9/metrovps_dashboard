"use client";
import { T } from "@/components/i18n";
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

export function Avatar({ name, className = "size-9 text-xs" }: { name: string; className?: string }) {
  return (
    <span className={cx("grid shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-fg", className)}>
      {initials(name)}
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
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(23rem,100vw)] overflow-y-auto border-l border-line bg-panel p-0 text-fg shadow-lift backdrop:bg-ink/50 open:animate-slide">
      <div className="flex h-14 items-center justify-between border-b border-line px-5">
        <p className="text-sm font-semibold"><T>Account</T></p>
        <button onClick={onClose} aria-label="Close profile" className="grid size-8 place-items-center rounded-lg text-mut transition-colors hover:bg-raise hover:text-fg">
          <Icon d={ICONS.close} className="size-4" />
        </button>
      </div>
      <div className="space-y-6 px-5 pb-8 pt-5">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} className="size-12 text-sm" />
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">{user.name}</h2>
            <p className="truncate text-sm text-mut">{user.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 divide-x divide-line rounded-lg border border-line">
          <div className="px-3.5 py-3">
            <dt className="text-xs text-mut"><T>Wallet balance</T></dt>
            <dd className="mt-1 text-lg font-semibold tracking-tight"><Taka value={summary.balance} /></dd>
          </div>
          <div className="px-3.5 py-3">
            <dt className="text-xs text-mut"><T>B2B credit</T></dt>
            <dd className="mt-1 text-lg font-semibold tracking-tight"><Taka value={summary.b2bBalance} /></dd>
          </div>
        </dl>

        <div className="grid grid-cols-3 divide-x divide-line rounded-lg border border-line">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} onClick={onClose} className="px-2 py-3 text-center transition-colors hover:bg-raise">
              <span className="block text-base font-semibold tabular-nums">{s.value}</span>
              <span className="text-xs text-mut"><T>{s.label}</T></span>
            </Link>
          ))}
        </div>

        <ul className="space-y-0.5">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={onClose} className="flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors hover:bg-raise">
                <Icon d={l.icon} className="size-[18px] text-mut" />
                <T>{l.label}</T>
                <Icon d={ICONS.chevron} className="ml-auto size-4 text-mut" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-line pt-5">
          <form action={toggleTheme}>
            <button className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors hover:bg-raise">
              <Icon d={ICONS.moon} className="size-[18px] text-mut" />
              <T>Dark mode</T>
              <span className="ml-auto flex h-5 w-9 rounded-full bg-line p-0.5 transition-colors dark:bg-accent">
                <span className="size-4 rounded-full bg-panel shadow-sm transition-transform dark:translate-x-4" />
              </span>
            </button>
          </form>
          <form action={logout}>
            <button className={cx(button("danger"), "w-full")}><Icon d={ICONS.logout} className="size-4" /><T>Sign out</T></button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
