"use client";
import { Taka } from "@/components/ui/taka";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { button, cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { Logo, LogoMark } from "@/components/ui/logo";
import type { User } from "@/lib/types";
import { CommandMenu } from "./command-menu";
import { Dock } from "./dock";
import { activeItem, GROUPS } from "./nav";
import { type Alert, Notifications } from "./notifications";
import { Avatar, ProfilePanel, type Summary } from "./profile-panel";
import { iconButton } from "./theme-button";

/** "auto" means: rail on tablets, expanded on desktops, until the user chooses. */
export type SidebarPref = "auto" | "open" | "closed";

export function Shell({ alerts, user, summary, initialPref, themeButton, children }: {
  alerts: Alert[]; user: User; summary: Summary; initialPref: SidebarPref; themeButton: React.ReactNode; children: React.ReactNode;
}) {
  const path = usePathname();
  const [pref, setPref] = useState(initialPref);
  const [drawer, setDrawer] = useState(false);
  const main = useRef<HTMLElement>(null);
  const [profile, setProfile] = useState(false);
  const current = activeItem(path);
  // A new page starts at the top, with the keyboard ready to scroll it.
  useEffect(() => { main.current?.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); }, [path]);

  useEffect(() => { setDrawer(false); setProfile(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  function toggle() {
    const collapsed = pref === "closed" || (pref === "auto" && innerWidth < 1024);
    const next = collapsed ? "open" : "closed";
    setPref(next);
    document.cookie = `sidebar=${next}; path=/; max-age=31536000; samesite=lax`; // display preference only
  }
  const openProfile = () => { setDrawer(false); setProfile(true); };

  return (
    <div data-side={pref} className="min-h-dvh">
      <div onClick={() => setDrawer(false)} aria-hidden
        className={cx("fixed inset-0 z-30 bg-ink/50 transition-opacity md:hidden", drawer ? "opacity-100" : "invisible opacity-0")} />

      <aside aria-label="Sidebar"
        className={cx("fixed inset-y-0 left-0 z-40 flex w-[15.5rem] max-w-[85vw] flex-col border-r border-line bg-panel transition-[transform,width] duration-200 rail:w-16",
          drawer ? "translate-x-0" : "max-md:invisible max-md:-translate-x-full")}>
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-4 rail:justify-center rail:px-0">
          <Link href="/overview" aria-label="MetroVPS dashboard"><Logo className="w-32 rail:hidden" /></Link>
          <Link href="/overview" aria-label="MetroVPS dashboard" className="hidden rail:block"><LogoMark className="size-8" /></Link>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className={cx(iconButton, "size-9 border-0 md:hidden")}><Icon d={ICONS.close} className="size-4" /></button>
        </div>

        <button onClick={toggle} aria-label="Collapse or expand sidebar"
          className="absolute -right-3 top-[1.15rem] hidden size-6 place-items-center rounded-full border border-line bg-panel text-mut shadow-soft transition-colors hover:border-line-strong hover:text-fg md:grid">
          <Icon d={ICONS.collapse} className="size-3.5 transition-transform duration-200 rail:rotate-180" />
        </button>

        <nav aria-label="Main" className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 rail:px-2">
          {GROUPS.map((group) => (
            <div key={group.title} className="pb-4">
              <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-mut/80 rail:sr-only">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = current?.href === item.href;
                  return (
                    <li key={item.href}>
                      <Link href={item.href} title={item.label} aria-current={active ? "page" : undefined} onClick={() => setDrawer(false)}
                        className={cx("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium transition-colors duration-150 rail:justify-center rail:px-0",
                          active ? "bg-accent/10 font-semibold text-accent" : "text-mut hover:bg-raise hover:text-fg")}>
                        <Icon d={item.icon} className="size-[18px]" />
                        <span className="truncate rail:sr-only">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-2.5 rail:p-2">
          <button onClick={openProfile} aria-label="Open your profile"
            className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-raise rail:justify-center rail:p-1">
            <Avatar name={user.name} className="size-8 text-[11px]" />
            <span className="min-w-0 flex-1 rail:hidden">
              <span className="block truncate text-[13px] font-semibold">{user.name}</span>
              <span className="block truncate text-xs text-mut">{user.email}</span>
            </span>
            <Icon d={ICONS.chevron} className="size-4 shrink-0 text-mut rail:hidden" />
          </button>
        </div>
      </aside>

      <div className="flex h-dvh flex-col transition-[padding] duration-200 md:pl-[15.5rem] rail:pl-16">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-panel px-3 sm:gap-3 md:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} className={cx(iconButton, "border-0 md:hidden")}><Icon d={ICONS.menu} /></button>
          <Link href="/overview" className="md:hidden"><LogoMark className="size-8 min-[420px]:hidden" /><span className="hidden min-[420px]:block"><Logo className="w-28" /></span></Link>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm md:flex">
            <span className="text-mut">Console</span>
            <span aria-hidden className="text-mut/50">/</span>
            <span className="truncate font-medium text-fg">{current?.label ?? "Dashboard"}</span>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <CommandMenu />
            <Link href="/billing/add-funds" title="Wallet and B2B balance — add funds"
              className="hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-line px-3 text-[13px] transition-colors hover:border-line-strong hover:bg-raise lg:flex">
              <Icon d={ICONS.wallet} className="size-4 text-mut" />
              <Taka value={summary.balance} className="font-semibold" />
              <span className="hidden items-center gap-2 2xl:flex">
                <span aria-hidden className="h-4 w-px bg-line" />
                <span className="text-mut">B2B <Taka value={summary.b2bBalance} className="font-semibold text-fg" /></span>
              </span>
            </Link>
            <Link href="/security/2fa" title={summary.twoFactor ? "Two-factor is on" : "Two-factor is off"} aria-label={summary.twoFactor ? "Two-factor is on" : "Two-factor is off"}
              className={cx(iconButton, "max-sm:hidden", summary.twoFactor ? "text-ok" : "")}><Icon d={ICONS.shield} /></Link>
            <Notifications alerts={alerts} />
            {path !== "/deploy" && (
              <Link href="/deploy" className={cx(button(), "max-sm:hidden")}><Icon d={ICONS.plus} className="size-4" /> New server</Link>
            )}
            {themeButton}
            <button onClick={openProfile} aria-label="Open your profile"
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line pl-1 pr-1 transition-colors hover:border-line-strong xl:pr-3">
              <Avatar name={user.name} className="size-7 text-[10px]" />
              <span className="hidden max-w-28 truncate text-[13px] font-semibold xl:block">{user.name}</span>
            </button>
          </div>
        </header>
        <main ref={main} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none">
          <div className="mx-auto w-full max-w-[1360px] px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-8">{children}</div>
        </main>
      </div>

      <Dock current={current?.href} onMore={() => setDrawer(true)} />
      <ProfilePanel open={profile} onClose={() => setProfile(false)} user={user} summary={summary} />
    </div>
  );
}
