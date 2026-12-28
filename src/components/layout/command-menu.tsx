"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { GROUPS, NAV } from "./nav";
import { iconButton } from "./theme-button";

export function CommandMenu() {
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

  const groups = useMemo(() => GROUPS
    .map((g) => ({ ...g, items: g.items.filter((n) => n.label.toLowerCase().includes(query.trim().toLowerCase())) }))
    .filter((g) => g.items.length), [query]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    if (dialog.current?.open) document.getElementById(`cmd-${flat[active]?.href}`)?.scrollIntoView({ block: "nearest" });
  }, [active, flat]);

  const go = (href: (typeof NAV)[number]["href"]) => { close(); router.push(href); };

  return (
    <>
      <button onClick={open} aria-label="Search pages" className={cx(iconButton, "xl:flex xl:w-auto xl:gap-2 xl:px-4")}>
        <Icon d={ICONS.search} className="size-[18px]" />
        <span className="hidden text-sm font-bold xl:inline">Search</span>
        <kbd className="hidden rounded-lg border border-line bg-raise px-1.5 py-0.5 font-mono text-[10px] font-semibold text-mut 2xl:inline">Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Quick search" onClick={(e) => e.target === e.currentTarget && close()}
        className="mx-auto mt-[12vh] w-[min(32rem,92vw)] overflow-hidden rounded-[1.5rem] border border-line bg-panel p-0 text-fg shadow-lift backdrop:bg-ink/70 backdrop:backdrop-blur-sm open:animate-pop">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon d={ICONS.search} className="size-5 text-accent" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages and actions…" aria-label="Search pages"
            role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={flat[active] ? `cmd-${flat[active].href}` : undefined}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, Math.max(0, flat.length - 1))); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter") { e.preventDefault(); if (flat[active]) go(flat[active].href); }
            }}
            className="h-14 w-full bg-transparent text-[15px] font-semibold outline-none placeholder:text-mut/70" />
          <kbd className="rounded-lg border border-line bg-raise px-1.5 py-0.5 font-mono text-[10px] font-semibold text-mut">esc</kbd>
        </div>
        <div id="cmd-list" role="listbox" aria-label="Pages" className="max-h-[52vh] overflow-y-auto p-2">
          {groups.map((g) => (
            <div key={g.title} className="mb-1.5">
              <p className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-mut/60">{g.title}</p>
              <ul>
                {g.items.map((n) => {
                  const index = flat.indexOf(n);
                  const on = index === active;
                  return (
                    <li key={n.href} id={`cmd-${n.href}`} role="option" aria-selected={on}>
                      <button type="button" onMouseMove={() => setActive(index)} onClick={() => go(n.href)}
                        className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition", on ? "bg-accent/12 text-accent" : "text-mut hover:text-fg")}>
                        <span className={cx("grid size-8 shrink-0 place-items-center rounded-xl transition", on ? "bg-accent text-accent-fg" : "bg-raise text-mut")}><Icon d={n.icon} className="size-4" /></span>
                        <span className="flex-1 truncate">{n.label}</span>
                        <Icon d={ICONS.arrowRight} className={cx("size-4 transition duration-200", on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!flat.length && (
            <p className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-mut">
              <span className="grid size-11 place-items-center rounded-2xl bg-raise"><Icon d={ICONS.search} /></span>
              No page matches the search.
            </p>
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-line bg-raise/50 px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-mut">
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-line bg-panel px-1.5 py-0.5">↑</kbd><kbd className="rounded border border-line bg-panel px-1.5 py-0.5">↓</kbd> Navigate</span>
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-line bg-panel px-1.5 py-0.5">↵</kbd> Open</span>
          <span className="ml-auto hidden sm:inline">{flat.length} results</span>
        </div>
      </dialog>
    </>
  );
}
