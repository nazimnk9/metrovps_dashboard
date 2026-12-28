"use client";
import { useState } from "react";
import { cx } from ".";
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
  const pager = "rounded-xl border border-line px-3 py-1.5 text-sm transition hover:border-accent disabled:opacity-40";

  return (
    <div className="@container">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2 font-semibold">Show
          <span className="block w-20"><Select small label="Entries per page" value={String(size)} options={["10", "25", "50"]} onChange={(v) => { setSize(Number(v)); setPage(0); }} /></span>entries
        </div>
        <div className="w-full sm:w-72"><Input name="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search table" /></div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="@max-3xl:hidden">
            <tr className="bg-accent/8">
              {columns.map((c, i) => (
                <th key={c} className="whitespace-nowrap px-2.5 py-3 first:rounded-l-xl last:rounded-r-xl" aria-sort={order?.column === i ? (order.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button onClick={() => setOrder({ column: i, dir: order?.column === i && order.dir === 1 ? -1 : 1 })} className="flex items-center gap-1 font-bold">
                    {c}<span className={cx("text-xs", order?.column === i ? "text-accent" : "opacity-30")}>{order?.column === i ? (order.dir === 1 ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="stagger">
            {shown.map((r) => (
              <tr key={r.key} className="border-b border-line transition-colors hover:bg-accent/5 @max-3xl:mb-3 @max-3xl:block @max-3xl:rounded-2xl @max-3xl:border @max-3xl:p-3">
                {r.cells.map((cell, i) => (
                  <td key={i} className="px-2.5 py-3 align-middle @max-3xl:flex @max-3xl:items-center @max-3xl:justify-between @max-3xl:gap-4 @max-3xl:px-1 @max-3xl:py-1.5 @max-3xl:text-right">
                    <span className="text-left text-xs font-bold text-mut @3xl:hidden">{columns[i]}</span>
                    <div className="min-w-0 break-words">{typeof cell === "string" ? <span className="@3xl:whitespace-nowrap">{cell}</span> : cell}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && <p className="py-8 text-center text-sm text-mut">{empty}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-mut">
        <p>Showing {found.length ? current * size + 1 : 0} to {current * size + shown.length} of {found.length} entries</p>
        <div className="flex items-center gap-2">
          <button className={pager} disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>
          <span>{current + 1} / {pages}</span>
          <button className={pager} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
