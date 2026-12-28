"use client";
import { useState } from "react";
import { cx } from ".";
import { Icon } from "./icon";
import { Input } from "./input";
import { Select } from "./select";

export interface Row { key: string; cells: React.ReactNode[]; sort: (string | number)[]; search: string }

/** Search, page size, column sorting and paging. Becomes stacked cards on phones. */
export function DataTable({ columns, rows, empty = "No data available in table" }: { columns: string[]; rows: Row[]; empty?: string }) {
  const [query, setQuery] = useState("");
  const [size, setSize] = useState(25);
  const [page, setPage] = useState(0);
  const [order, setOrder] = useState<{ column: number; dir: 1 | -1 } | null>(null);

  const found = rows.filter((r) => r.search.toLowerCase().includes(query.toLowerCase()));
  if (order) {
    found.sort((a, b) => {
      const x = a.sort[order.column] ?? "", y = b.sort[order.column] ?? "";
      return order.dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
  }
  const pages = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * size, (current + 1) * size);
  const pager = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-panel px-3 text-sm font-medium transition-colors hover:border-line-strong hover:text-fg disabled:pointer-events-none disabled:opacity-40";

  return (
    <div className="@container">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2 text-mut">Show
          <span className="block w-20"><Select small label="Entries per page" value={String(size)} options={["10", "25", "50"]} onChange={(v) => { setSize(Number(v)); setPage(0); }} /></span>entries
        </div>
        <div className="w-full sm:w-64"><Input name="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search table" /></div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="@max-3xl:hidden">
            <tr className="border-b border-line">
              {columns.map((c, i) => (
                <th key={c} className="whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-mut" aria-sort={order?.column === i ? (order.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button onClick={() => setOrder({ column: i, dir: order?.column === i && order.dir === 1 ? -1 : 1 })} className="group flex items-center gap-1.5 transition-colors hover:text-fg">
                    {c}<span className={cx("text-xs transition-opacity", order?.column === i ? "text-accent" : "opacity-30 group-hover:opacity-70")}>{order?.column === i ? (order.dir === 1 ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.key} className="border-b border-line transition-colors last:border-0 hover:bg-raise @max-3xl:mb-3 @max-3xl:block @max-3xl:rounded-lg @max-3xl:border @max-3xl:bg-panel @max-3xl:p-3">
                {r.cells.map((cell, i) => (
                  <td key={i} className="px-3 py-3 align-middle @max-3xl:flex @max-3xl:items-center @max-3xl:justify-between @max-3xl:gap-4 @max-3xl:px-1 @max-3xl:py-1.5 @3xl:text-left">
                    <span className="shrink-0 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-mut @3xl:hidden">{columns[i]}</span>
                    <div className="min-w-0 break-words text-right @3xl:text-left">{typeof cell === "string" ? <span className="@3xl:whitespace-nowrap">{cell}</span> : cell}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && (
        <p className="flex flex-col items-center gap-2 py-10 text-center text-sm text-mut">
          <span className="grid size-10 place-items-center rounded-lg bg-raise text-mut"><Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" className="size-[18px]" /></span>
          {empty}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-mut">
        <p>Showing <b className="font-semibold text-fg">{found.length ? current * size + 1 : 0}</b> to <b className="font-semibold text-fg">{current * size + shown.length}</b> of <b className="font-semibold text-fg">{found.length}</b> entries</p>
        <div className="flex items-center gap-2">
          <button className={pager} disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>
          <span className="min-w-14 rounded-lg border border-line bg-raise px-2.5 py-1 text-center font-mono text-xs text-mut">{current + 1} / {pages}</span>
          <button className={pager} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
