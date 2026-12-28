"use client";
import Link from "next/link";
import { useState } from "react";
import { Card, cx, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { dateTime, TICKET_STATUSES } from "@/lib/catalog";
import type { Ticket } from "@/lib/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  const [filter, setFilter] = useState("");
  return (
    <>
      <Card className="mb-4 overflow-hidden p-0!">
        <h2 className="sr-only">Filter tickets by status</h2>
        <div className="grid grid-cols-3 gap-px bg-line sm:grid-cols-6">
          {TICKET_STATUSES.map((s) => {
            const on = filter === s;
            return (
              <button key={s} type="button" aria-pressed={on} onClick={() => setFilter(on ? "" : s)}
                className={cx("px-4 py-3 text-left transition-colors hover:bg-raise", on ? "bg-accent/5!" : "bg-panel")}>
                <span className={cx("block text-xl font-semibold leading-none tabular-nums", on ? "text-accent" : "text-fg")}>{tickets.filter((t) => t.status === s).length}</span>
                <span className={cx("mt-1.5 block text-xs capitalize", on ? "font-medium text-accent" : "text-mut")}>{s}</span>
              </button>
            );
          })}
        </div>
      </Card>
      <Card className="animate-rise">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mut">
            {filter ? <>Showing <b className="font-medium capitalize text-fg">{filter}</b> tickets</> : "All tickets, newest first"}
            {filter && <button onClick={() => setFilter("")} className="ml-2 font-medium text-accent hover:underline">Clear filter</button>}
          </p>
        </div>
        <DataTable columns={["Ticket ID", "Department", "Subject", "Status", "Last Update"]} rows={tickets.filter((t) => !filter || t.status === filter).map((t) => ({
          key: t.id, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.department, t.subject, t.status, t.updated],
          cells: [<Link key="i" href={`/support/${t.id}`} className="font-mono font-medium text-accent hover:underline">{t.id}</Link>, t.department, <Link key="s" href={`/support/${t.id}`} className="font-medium hover:text-accent">{t.subject}</Link>, <Status key="t" value={t.status} />, dateTime(t.updated)],
        }))} />
      </Card>
    </>
  );
}
