"use client";
import { T } from "@/components/i18n";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { GROUPS, NAV, type NavItem } from "./nav";
import { iconButton } from "./theme-button";

export function CommandMenu({ owned }: { owned: NavItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const open = () => { setQuery(""); setActive(0); if (!dialog.current?.open) dialog.current?.showModal(); };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const groups = useMemo(() => [...GROUPS, { title: "Your resources", items: query.trim() ? owned : [] }]
    .map((g) => ({ ...g, items: g.items.filter((n) => n.label.toLowerCase().includes(query.trim().toLowerCase())) }))
    .filter((g) => g.items.length), [query, owned]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    if (dialog.current?.open) document.getElementById(`cmd-${flat[active]?.href}-${flat[active]?.label}`)?.scrollIntoView({ block: "nearest" });
  }, [active, flat]);

  const go = (href: (typeof NAV)[number]["href"]) => { close(); router.push(href); };

  return (
    <>
      <button onClick={open} aria-label="Search pages" className={cx(iconButton, "lg:flex lg:w-56 xl:w-80 lg:items-center lg:gap-2.5 lg:px-4")}>
        <Icon d={ICONS.search} className="size-[18px]" />
        <span className="hidden text-[13px] font-medium text-mut lg:inline"><T>Search or jump to…</T></span>
        <kbd className="ml-auto hidden rounded-md bg-raise px-1.5 py-0.5 font-mono text-[10px] font-medium text-mut lg:inline"><T>Ctrl K</T></kbd>
      </button>
      <dialog ref={dialog} aria-label="Quick search" onClick={(e) => e.target === e.currentTarget && close()}
        className="mx-auto mt-[12vh] w-[min(36rem,92vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-fg shadow-lift backdrop:bg-ink/50 open:animate-pop">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon d={ICONS.search} className="size-[18px] text-mut" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages, servers, domains…" aria-label="Search pages"
            role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={flat[active] ? `cmd-${flat[active].href}-${flat[active].label}` : undefined}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, Math.max(0, flat.length - 1))); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter") { e.preventDefault(); if (flat[active]) go(flat[active].href); }
            }}
            className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-mut/70" />
          <kbd className="rounded border border-line bg-raise px-1.5 py-0.5 font-mono text-[10px] font-medium text-mut"><T>esc</T></kbd>
        </div>
        <div id="cmd-list" role="listbox" aria-label="Pages" className="max-h-[52vh] overflow-y-auto p-2">
          {groups.map((g) => (
            <div key={g.title} className="mb-1.5">
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-mut"><T>{g.title}</T></p>
              <ul>
                {g.items.map((n) => {
                  const index = flat.indexOf(n);
                  const on = index === active;
                  return (
                    <li key={n.href + n.label} id={`cmd-${n.href}-${n.label}`} role="option" aria-selected={on}>
                      <button type="button" onMouseMove={() => setActive(index)} onClick={() => go(n.href)}
                        className={cx("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors", on ? "bg-raise text-fg" : "text-mut hover:text-fg")}>
                        <span className={cx("grid size-8 shrink-0 place-items-center rounded-md transition-colors", on ? "bg-accent text-accent-fg" : "bg-raise text-mut")}><Icon d={n.icon} className="size-4" /></span>
                        <span className="flex-1 truncate"><T>{n.label}</T></span>
                        <Icon d={ICONS.arrowRight} className={cx("size-4 transition-opacity", on ? "opacity-100" : "opacity-0")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!flat.length && (
            <p className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-mut">
              <span className="grid size-10 place-items-center rounded-lg bg-raise"><Icon d={ICONS.search} className="size-[18px]" /></span>
              <T>No page matches the search.</T>
            </p>
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-line bg-raise px-4 py-2.5 text-[11px] text-mut">
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-line bg-panel px-1.5 py-0.5 font-mono">↑</kbd><kbd className="rounded border border-line bg-panel px-1.5 py-0.5 font-mono">↓</kbd> <T>Navigate</T></span>
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-line bg-panel px-1.5 py-0.5 font-mono">↵</kbd> <T>Open</T></span>
          <span className="ml-auto hidden sm:inline">{flat.length} <T>results</T></span>
        </div>
      </dialog>
    </>
  );
}
