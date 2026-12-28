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
    <div data-side={pref} className="group/shell min-h-dvh">
      <div onClick={() => setDrawer(false)} aria-hidden
        className={cx("fixed inset-0 z-30 bg-ink/60 backdrop-blur-sm transition md:hidden", drawer ? "opacity-100" : "invisible opacity-0")} />

      <aside aria-label="Sidebar"
        className={cx("glass fixed inset-y-3 left-3 z-40 flex w-72 max-w-[85vw] flex-col rounded-[1.6rem] p-3.5 transition-all duration-300 md:w-[16.5rem] rail:w-[4.75rem] rail:p-2.5",
          drawer ? "max-md:bg-panel" : "max-md:invisible max-md:-translate-x-[110%]")}>
        <div className="flex h-12 items-center justify-between gap-2 rail:justify-center">
          <Link href="/overview" className="rail:hidden" aria-label="MetroVPS dashboard"><Logo className="w-40" /></Link>
          <Link href="/overview" className="hidden rail:block" aria-label="MetroVPS dashboard"><LogoMark className="size-10" /></Link>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className={cx(iconButton, "size-9 md:hidden")}><Icon d={ICONS.close} className="size-4" /></button>
        </div>

        <button onClick={toggle} aria-label="Collapse or expand sidebar"
          className="absolute -right-3.5 top-7 hidden size-7 place-items-center rounded-full border border-line bg-panel text-accent shadow-lift transition duration-200 hover:scale-110 hover:border-accent md:grid">
          <Icon d={ICONS.collapse} className="size-4 transition-transform duration-300 rail:rotate-180" />
        </button>

        <nav aria-label="Main" className="-mx-3.5 mt-3 no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-1 mask-y-from-[calc(100%-1.5rem)] rail:-mx-2.5 rail:px-2.5">
          {GROUPS.map((group) => (
            <div key={group.title} className="mb-3.5">
              <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-mut/60 rail:sr-only">{group.title}</p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = current?.href === item.href;
                  return (
                    <li key={item.href}>
                      <Link href={item.href} title={item.label} aria-current={active ? "page" : undefined} onClick={() => setDrawer(false)}
                        className={cx("group relative flex h-10 items-center gap-2.5 rounded-xl px-2.5 text-[13.5px] font-semibold transition-all duration-200 rail:justify-center rail:px-0",
                          active ? "bg-accent/10 text-accent ring-1 ring-accent/25" : "text-mut hover:bg-raise hover:text-fg")}>
                        <span aria-hidden className={cx("absolute -left-3.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-linear-to-b from-brand-sky to-brand transition-transform duration-300 rail:-left-2.5", active ? "scale-y-100" : "scale-y-0")} />
                        <Icon d={item.icon} className="size-[18px] transition-transform duration-300 group-hover:scale-110" />
                        <span className="truncate rail:sr-only">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <button onClick={openProfile} aria-label="Open your profile"
          className="group mt-1 flex items-center gap-3 rounded-2xl border border-line bg-panel/60 p-2 text-left transition hover:border-accent/40 hover:bg-panel rail:justify-center rail:border-0 rail:bg-transparent rail:p-0">
          <Avatar name={user.name} className="size-10 text-xs" />
          <span className="min-w-0 rail:hidden">
            <span className="block truncate text-sm font-bold">{user.name}</span>
            <span className="block truncate text-xs text-mut">{user.email}</span>
          </span>
          <Icon d={ICONS.chevron} className="ml-auto size-4 text-mut transition group-hover:translate-x-0.5 rail:hidden" />
        </button>
      </aside>

      <div className="flex h-dvh flex-col transition-[padding] duration-300 md:pl-[17.25rem] rail:pl-[5.5rem]">
        <header className="relative z-20 shrink-0 px-3 pt-3 md:px-6">
          <div className="glass flex items-center gap-2 rounded-[1.4rem] px-2.5 py-2 sm:gap-3 sm:px-3.5">
            <button onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} className={cx(iconButton, "md:hidden")}><Icon d={ICONS.menu} /></button>
            <Link href="/overview" className="md:hidden"><LogoMark className="size-10 min-[420px]:hidden" /><span className="hidden min-[420px]:block"><Logo className="w-32" /></span></Link>
            <div className="hidden min-w-0 items-center gap-2 text-sm text-mut md:flex">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">Console</span>
              <span aria-hidden className="text-mut/50">/</span>
              <span className="truncate font-bold text-fg">{current?.label}</span>
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
              <CommandMenu />
              <Link href="/billing/add-funds" title="Account and B2B balance" className="hidden h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl border border-line bg-panel/80 px-3 text-sm shadow-soft transition hover:border-accent/50 lg:flex">
                <Icon d={ICONS.wallet} className="size-4 text-accent" />
                <Taka value={summary.balance} className="text-accent" />
                <span aria-hidden className="h-5 w-px bg-line" />
                <span className="flex items-center gap-1.5 font-semibold text-mut">B2B <Taka value={summary.b2bBalance} className="text-fg" /></span>
              </Link>
              <Link href="/security/2fa" title={summary.twoFactor ? "Two-factor is on" : "Two-factor is off"} aria-label={summary.twoFactor ? "Two-factor is on" : "Two-factor is off"}
                className={cx(iconButton, "max-sm:hidden", summary.twoFactor ? "text-ok" : "text-bad")}><Icon d={ICONS.shield} /></Link>
              <Notifications alerts={alerts} />
              <Link href="/deploy" className={cx(button(), "h-11 max-2xl:hidden")}>+ New server</Link>
              {themeButton}
              <button onClick={openProfile} aria-label="Open your profile" className="flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-line bg-panel/80 px-1 shadow-soft transition hover:border-accent/50 xl:pr-3">
                <Avatar name={user.name} className="size-8 text-xs" />
                <span className="hidden max-w-32 truncate text-sm font-bold xl:block">{user.name}</span>
              </button>
            </div>
          </div>
        </header>
        <main ref={main} tabIndex={-1} className="scroll-fade mt-2 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-24 pt-6 outline-none md:px-6 md:pb-8">{children}</main>
      </div>

      <Dock current={current?.href} onMore={() => setDrawer(true)} />
      <ProfilePanel open={profile} onClose={() => setProfile(false)} user={user} summary={summary} />
    </div>
  );
}
