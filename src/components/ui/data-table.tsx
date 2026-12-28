"use client";
import { T, useT } from "@/components/i18n";
import { startTransition, useActionState, useState, useEffect, useRef } from "react";
import { csv } from "@/lib/csv";
import type { FormState } from "@/lib/types";
import { button, cx } from ".";
import { Icon, ICONS } from "./icon";
import { Input } from "./input";
import { Select } from "./select";
import { toast } from "./toaster";

export interface Row { key: string; cells: React.ReactNode[]; sort: (string | number)[]; search: string; tag?: string; details?: [string, React.ReactNode][] }
export interface Bulk { action: (state: FormState, form: FormData) => Promise<FormState>; options: { value: string; label: string }[] }

/** Filter chips, search, sorting, density, CSV of the filtered view, optional bulk actions and paging. Rows render as separate tiles. */
export function DataTable({ columns, rows, empty = "Nothing to show yet", name = "export", bulk }: { columns: string[]; rows: Row[]; empty?: string; name?: string; bulk?: Bulk }) {
  const tr = useT();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [openKey, setOpenKey] = useState("");
  const sheet = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState<{ column: number; dir: 1 | -1 } | null>(null);
  const [, run, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await bulk!.action(previous, data);
    toast(result.message ?? "Done.");
    if (result.ok) setPicked([]);
    return result;
  }, {});

  const opened = rows.find((r) => r.key === openKey);
  useEffect(() => { if (opened) sheet.current?.showModal(); else sheet.current?.close(); }, [opened?.key]);
  /** A click on the row itself, not on a control inside it, shows everything about that record. */
  function openRow(e: React.MouseEvent | React.KeyboardEvent, key: string) {
    if ((e.target as HTMLElement).closest("a,button,input,label,select,textarea,dialog") || window.getSelection()?.toString()) return;
    setOpenKey(key);
  }
  const tags = [...new Set(rows.flatMap((r) => (r.tag ? [r.tag] : [])))];
  const found = rows.filter((r) => (!tag || r.tag === tag) && r.search.toLowerCase().includes(query.toLowerCase()));
  if (order) {
    found.sort((a, b) => {
      const x = a.sort[order.column] ?? "", y = b.sort[order.column] ?? "";
      return order.dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
  }
  const pages = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * size, (current + 1) * size);
  const allPicked = shown.length > 0 && shown.every((r) => picked.includes(r.key));

  function download() {
    const url = URL.createObjectURL(new Blob([csv([columns, ...found.map((r) => columns.map((_, i) => r.sort[i]))])], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  }
  const chip = "rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition-colors";
  const tool = "grid size-11 shrink-0 place-items-center rounded-xl bg-raise text-mut transition-colors hover:text-accent";

  return (
    <div className="@container">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="min-w-48 flex-1"><Input name="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search table" /></div>
        <span className="block w-24"><Select label="Rows per page" value={String(size)} options={["10", "25", "50"]} onChange={(v) => { setSize(Number(v)); setPage(0); }} /></span>
        <button type="button" onClick={() => setDense(!dense)} aria-pressed={dense} title="Compact rows" aria-label="Compact rows" className={cx(tool, dense && "bg-accent/12! text-accent")}><Icon d="M4 6h16M4 10h16M4 14h16M4 18h16" className="size-4" /></button>
        <button type="button" onClick={download} title="Download this view as CSV" aria-label="Download this view as CSV" className={tool}><Icon d={ICONS.download} className="size-4" /></button>
      </div>
      {tags.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {["", ...tags].map((t) => (
            <button key={t || "all"} type="button" aria-pressed={tag === t} onClick={() => { setTag(t); setPage(0); }} className={cx(chip, tag === t ? "bg-accent text-accent-fg" : "bg-raise text-mut hover:text-fg")}>
              <T>{t || "All"}</T> <span className="opacity-60">{t ? rows.filter((r) => r.tag === t).length : rows.length}</span>
            </button>
          ))}
        </div>
      )}
      {bulk && picked.length > 0 && (
        <div className="mb-3 flex animate-pop flex-wrap items-center gap-2 rounded-2xl bg-fg px-4 py-2.5 text-sm text-bg">
          <b className="mr-auto">{picked.length} <T>selected</T></b>
          {bulk.options.map((o) => (
            <button key={o.value} type="button" disabled={pending} className={cx(button("ghost"), "h-8! bg-bg/15! text-bg! text-xs!")}
              onClick={() => { const data = new FormData(); data.set("ids", picked.join(",")); data.set("action", o.value); startTransition(() => run(data)); }}><T>{o.label}</T></button>
          ))}
          <button type="button" onClick={() => setPicked([])} aria-label="Clear selection" className="px-1">✕</button>
        </div>
      )}
      <table className="w-full border-separate border-spacing-y-2 text-left text-sm @max-3xl:block">
        <thead className="@max-3xl:hidden">
          <tr className="bg-accent/10">
            {bulk && <th className="w-10 pl-4"><input type="checkbox" aria-label="Select all rows on this page" checked={allPicked} onChange={() => setPicked(allPicked ? [] : shown.map((r) => r.key))} className="size-4 accent-accent" /></th>}
            {columns.map((c, i) => (
              <th key={c} className="whitespace-nowrap px-4 py-2.5 text-xs font-bold text-accent" aria-sort={order?.column === i ? (order.dir === 1 ? "ascending" : "descending") : "none"}>
                <button type="button" onClick={() => setOrder({ column: i, dir: order?.column === i && order.dir === 1 ? -1 : 1 })} className="flex items-center gap-1 hover:text-accent">
                  <T>{c}</T><span aria-hidden className={order?.column === i ? "text-accent" : "opacity-30"}><T>{order?.column === i && order.dir === -1 ? "▼" : "▲"}</T></span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="@max-3xl:block">
          {shown.map((r) => (
            <tr key={r.key} tabIndex={0} aria-label={`${tr("View details")}: ${r.sort[0]}`} onClick={(e) => openRow(e, r.key)}
              onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) openRow(e, r.key); }} className="group cursor-pointer @max-3xl:mb-3 @max-3xl:block @max-3xl:rounded-2xl @max-3xl:bg-raise @max-3xl:p-3">
              {bulk && (
                <td className="bg-raise pl-4 @3xl:rounded-l-2xl @max-3xl:block @max-3xl:pl-1">
                  <input type="checkbox" aria-label={`Select ${r.key}`} checked={picked.includes(r.key)} onChange={() => setPicked(picked.includes(r.key) ? picked.filter((k) => k !== r.key) : [...picked, r.key])} className="size-4 accent-accent" />
                </td>
              )}
              {r.cells.map((cell, i) => (
                <td key={i} className={cx("bg-raise px-4 align-middle transition-colors group-hover:bg-accent/8 @max-3xl:flex @max-3xl:items-center @max-3xl:justify-between @max-3xl:gap-4 @max-3xl:bg-transparent! @max-3xl:px-1 @max-3xl:py-1.5",
                  dense ? "py-1.5" : "py-4", !bulk && i === 0 && "@3xl:rounded-l-2xl", i === r.cells.length - 1 && "@3xl:rounded-r-2xl")}>
                  <span className="shrink-0 text-xs font-semibold text-mut @3xl:hidden">{tr(columns[i]!)}</span>
                  <div className="min-w-0 break-words @max-3xl:text-right">{cell}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <dialog ref={sheet} aria-label={tr("Details")} onClose={(e) => e.target === e.currentTarget && setOpenKey("")} onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
        className="m-0 ml-auto h-dvh max-h-dvh w-[min(34rem,100vw)] bg-panel p-0 text-left text-fg shadow-lift backdrop:bg-ink/60 open:animate-slide">
        {opened && (
          <div className="flex min-h-full flex-col">
            <div className="flex items-center justify-between gap-3 bg-accent px-5 py-4 text-white">
              <div className="min-w-0"><p className="text-xs text-white/85">{tr("Details")}</p><h2 className="break-all text-lg font-extrabold">{String(opened.sort[0])}</h2></div>
              <button type="button" onClick={() => sheet.current?.close()} aria-label={tr("Close")} className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/15 hover:bg-white/25"><Icon d={ICONS.close} className="size-4" /></button>
            </div>
            <dl className="rows px-5 py-2 text-sm">
              {columns.map((c, i) => c !== "Actions" && c !== "Open" && <div key={c}><dt>{tr(c)}</dt><dd>{opened.cells[i]}</dd></div>)}
              {opened.details?.filter(([label]) => !columns.includes(label)).map(([label, value]) => <div key={label}><dt>{tr(label)}</dt><dd>{value}</dd></div>)}
            </dl>
            {columns.map((c, i) => (c === "Actions" || c === "Open") && <div key={c} className="flex flex-wrap items-start gap-2 border-t border-line px-5 py-4">{opened.cells[i]}</div>)}
          </div>
        )}
      </dialog>
      {!shown.length && <p className="rounded-2xl border-2 border-dashed border-line py-10 text-center text-sm text-mut"><T>{rows.length ? "No rows match your filter." : empty}</T></p>}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-mut">
        <p>{found.length ? current * size + 1 : 0}–{current * size + shown.length} <T>of</T> {found.length}</p>
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label="Previous page" className={cx(tool, "size-9!")} disabled={!current} onClick={() => setPage(current - 1)}><Icon d={ICONS.collapse} className="size-4" /></button>
          <span className="px-2 font-semibold text-fg">{current + 1} / {pages}</span>
          <button type="button" aria-label="Next page" className={cx(tool, "size-9!")} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><Icon d={ICONS.chevron} className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}
