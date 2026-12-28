"use client";
import { T } from "@/components/i18n";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from ".";
import { Icon, ICONS } from "./icon";

export interface Option { value: string; label: string }

/** Listbox with the keyboard behaviour of a native select. Submits through a hidden input. */
export function Select({ name, value, defaultValue, onChange, options, label, labelledBy, small, icon }: {
  name?: string; value?: string; defaultValue?: string; onChange?: (value: string) => void;
  options: (string | Option)[]; label?: string; labelledBy?: string; small?: boolean; icon?: string;
}) {
  const list: Option[] = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const initial = defaultValue ?? list[0]?.value ?? "";
  const [own, setOwn] = useState(initial);
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = value ?? own;
  const selected = Math.max(0, list.findIndex((o) => o.value === current));

  useEffect(() => {
    const form = button.current?.closest("form");
    const reset = () => setOwn(initial);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [initial]);
  useEffect(() => { if (open) menu.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [open, active]);

  function show() {
    const box = button.current!.getBoundingClientRect();
    setUp(window.innerHeight - box.bottom < 280 && box.top > 280);
    setActive(selected);
    setOpen(true);
  }
  function pick(index: number) {
    const next = list[index]!.value;
    setOwn(next);
    onChange?.(next);
    setOpen(false);
  }
  function key(e: React.KeyboardEvent) {
    const last = list.length - 1;
    const move: Record<string, number> = { ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last };
    if (e.key in move) { e.preventDefault(); if (open) setActive(move[e.key]!); else show(); }
    else if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(active); }
    else if (open && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1 && e.key !== " ") {
      const found = list.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (found >= 0) { if (open) setActive(found); else pick(found); }
    }
  }

  return (
    <span className="relative block text-left font-normal">
      {name && <input type="hidden" name={name} value={current} />}
      <button ref={button} type="button" role="combobox" aria-expanded={open} aria-controls={id} aria-haspopup="listbox" aria-label={label} aria-labelledby={labelledBy}
        aria-activedescendant={open ? `${id}-${active}` : undefined} onClick={(e) => { e.currentTarget.focus(); if (open) setOpen(false); else show(); }} onKeyDown={key} onBlur={() => setOpen(false)}
        className={cx("field flex items-center gap-2", small ? "h-9! min-h-0! rounded-lg! px-2.5! text-xs" : icon ? "pl-2!" : "", open && "field-open")}>
        {!small && icon && (
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-raise text-mut">
            <Icon d={icon} className="size-4" />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-left font-medium"><T>{list[selected]?.label}</T></span>
        <Icon d={ICONS.chevron} className={cx("size-4 text-mut transition-transform duration-200", open ? "-rotate-90" : "rotate-90")} />
      </button>
      {open && (
        <ul ref={menu} id={id} role="listbox" className={cx("no-scrollbar absolute left-0 z-40 max-h-64 w-full min-w-40 animate-pop overflow-y-auto rounded-xl border border-line bg-panel p-1 shadow-lift", up ? "bottom-full mb-1.5" : "top-full mt-1.5")}>
          {list.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === selected}
              onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(i)}
              className={cx("flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
                i === active && i !== selected && "bg-raise", i === selected && "bg-accent/10 font-semibold text-accent")}>
              <T>{o.label}</T>{i === selected && <Icon d={ICONS.check} className="size-4" />}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
