"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { NAV } from "./nav";
import { iconButton } from "./theme-button";

export function CommandMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const items = NAV.filter((n) => n.label.toLowerCase().includes(query.toLowerCase()));
  const open = () => { setQuery(""); if (!dialog.current?.open) dialog.current?.showModal(); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const go = (href: (typeof NAV)[number]["href"]) => { dialog.current?.close(); router.push(href); };

  return (
    <>
      <button onClick={open} aria-label="Search" className={cx(iconButton, "xl:flex xl:w-auto xl:gap-2 xl:px-4")}>
        <Icon d={ICONS.search} />
        <span className="hidden text-sm font-bold xl:inline">Search</span>
        <kbd className="hidden rounded-md bg-raise px-1.5 py-0.5 text-xs text-mut 2xl:inline">Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Quick search" className="mx-auto mt-[15vh] w-[min(28rem,92vw)] rounded-2xl border border-line bg-panel p-3 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-sm open:animate-pop">
        <form onSubmit={(e) => { e.preventDefault(); if (items[0]) go(items[0].href); }}>
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to…" className="w-full rounded-2xl bg-bg px-4 py-3 outline-none" />
        </form>
        <ul className="mt-2 max-h-[50vh] overflow-y-auto">
          {items.map((n) => <li key={n.href}><button onClick={() => go(n.href)} className="w-full rounded-xl px-4 py-2.5 text-left text-sm hover:bg-accent/15">{n.label}</button></li>)}
          {!items.length && <li className="px-4 py-3 text-sm text-mut">Nothing found.</li>}
        </ul>
      </dialog>
    </>
  );
}
