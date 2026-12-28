"use client";
import { T, useT } from "@/components/i18n";
import { Taka } from "@/components/ui/taka";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { Logo, LogoMark } from "@/components/ui/logo";
import type { User } from "@/lib/types";
import { CommandMenu } from "./command-menu";
import { Dock } from "./dock";
import { activeItem, GROUPS, type NavItem } from "./nav";
import { QuickCreate } from "./quick-create";
import { type Alert, Notifications } from "./notifications";
import { Avatar, ProfilePanel, type Summary } from "./profile-panel";
import { iconButton } from "./theme-button";

/** "auto" means: rail on tablets, expanded on desktops, until the user chooses. */
export type SidebarPref = "auto" | "open" | "closed";

export function Shell({ owned, alerts, user, summary, initialPref, themeButton, children }: {
  owned: NavItem[]; alerts: Alert[]; user: User; summary: Summary; initialPref: SidebarPref; themeButton: React.ReactNode; children: React.ReactNode;
}) {
  const t = useT();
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
  const group = GROUPS.find((g) => g.items.some((i) => i.href === current?.href)) ?? GROUPS[0]!;
  const openProfile = () => { setDrawer(false); setProfile(true); };

  return (
    <div data-side={pref} className="min-h-dvh">
      <div onClick={() => setDrawer(false)} aria-hidden
        className={cx("fixed inset-0 z-30 bg-ink/50 transition-opacity md:hidden", drawer ? "opacity-100" : "invisible opacity-0")} />

      <aside aria-label="Sidebar"
        className={cx("fixed inset-y-0 left-0 z-40 flex max-w-[92vw] transition-transform duration-200", drawer ? "translate-x-0" : "max-md:invisible max-md:-translate-x-full")}>
        <div className="flex w-[5.25rem] shrink-0 flex-col items-center bg-rail text-white">
          <Link href="/overview" aria-label="MetroVPS dashboard" className="my-3 grid size-12 place-items-center rounded-xl bg-white"><LogoMark className="size-8" /></Link>
          <nav aria-label="Sections" className="no-scrollbar flex w-full flex-1 flex-col gap-1 overflow-y-auto px-2 py-1">
            {GROUPS.map((g) => (
              <Link key={g.title} href={g.items[0]!.href} aria-current={g === group ? "true" : undefined}
                className={cx("flex shrink-0 flex-col items-center gap-1 rounded-lg py-2.5 text-[10px] font-bold transition-colors", g === group ? "bg-white text-[#0050c0]" : "text-white/85 hover:bg-white/15 hover:text-white")}>
                <Icon d={g.icon} className="size-5" /><T>{g.title}</T>
              </Link>
            ))}
          </nav>
          <button onClick={openProfile} aria-label="Open your profile" className="mb-3 rounded-full ring-2 ring-white/15"><Avatar name={user.name} className="size-10 text-xs" /></button>
        </div>

        <div className="flex w-56 min-w-0 flex-col border-r border-line bg-raise md:rail:hidden">
          <div className="flex h-18 shrink-0 items-center justify-between gap-2 px-5">
            <Logo className="w-28" />
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className={cx(iconButton, "md:hidden")}><Icon d={ICONS.close} className="size-4" /></button>
          </div>
          <nav aria-label="Main" className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
            {GROUPS.map((g) => (
              <div key={g.title} className={cx("mb-4", g !== group && "md:hidden")}>
                <p className="px-3 pb-2 text-xl font-extrabold tracking-tight text-accent max-md:text-xs max-md:text-mut"><T>{g.title}</T></p>
                <ul className="space-y-1">
                  {g.items.map((item) => {
                    const active = current?.href === item.href;
                    return (
                      <li key={item.href}>
                        <Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => setDrawer(false)}
                          className={cx("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors", active ? "bg-accent text-accent-fg" : "text-fg/80 hover:bg-accent/10 hover:text-accent")}>
                          <Icon d={item.icon} className="size-[18px]" />
                          <span className="truncate"><T>{item.label}</T></span>
                          {active && <span aria-hidden className="ml-auto size-1.5 shrink-0 rounded-full bg-white" />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          <Link href="/support/new" className="m-3 rounded-xl bg-accent p-4 text-white">
            <b className="block text-sm"><T>Need help?</T></b>
            <span className="mt-1 block text-xs text-white/85"><T>Open a ticket, our engineers are on call.</T></span>
          </Link>
        </div>
      </aside>

      <div className="flex h-dvh flex-col transition-[padding] duration-200 md:pl-[19.25rem] md:rail:pl-[5.25rem]">
        <header className="flex h-18 shrink-0 items-center gap-2 px-3 sm:gap-3 sm:px-4 md:px-5">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} className={cx(iconButton, "md:hidden")}><Icon d={ICONS.menu} /></button>
          <button onClick={toggle} aria-label={t("Show or hide the section menu")} title={t("Show or hide the section menu")} className={cx(iconButton, "max-md:hidden")}>
            <Icon d="M4 5h16v14H4zM9 5v14" className="size-[18px]" />
          </button>
          <CommandMenu owned={owned} />
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link href="/billing/add-funds" title="Wallet balance — add funds" className="glass hidden h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg pl-4 pr-1.5 text-[13px] lg:flex">
              <Taka value={summary.balance} className="font-bold" />
              <span className="grid size-8 place-items-center rounded-md bg-accent text-accent-fg"><Icon d={ICONS.plus} className="size-4" /></span>
            </Link>
            <QuickCreate />
            <Notifications alerts={alerts} />
            {themeButton}
            <button onClick={openProfile} aria-label="Open your profile" className="shrink-0 rounded-full md:hidden"><Avatar name={user.name} className="size-10 text-xs" /></button>
          </div>
        </header>
        <main ref={main} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none">
          <div className="w-full px-3 pb-24 pt-2 sm:px-4 md:px-5 md:pb-20">{children}</div>
        </main>
      </div>

      <Dock current={current?.href} onMore={() => setDrawer(true)} />
      <ProfilePanel open={profile} onClose={() => setProfile(false)} user={user} summary={summary} />
    </div>
  );
}
