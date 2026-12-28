"use client";
import Link from "next/link";
import { useState } from "react";
import { button, Card, cx, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { dateTime, TICKET_STATUSES } from "@/lib/catalog";
import type { Ticket } from "@/lib/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  const [filter, setFilter] = useState("");
  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {TICKET_STATUSES.map((s) => {
          const on = filter === s;
          return (
            <button key={s} aria-pressed={on} onClick={() => setFilter(on ? "" : s)}
              className={cx("glass spot rounded-xl p-4 text-left", on && "border-accent! bg-accent/5!")}>
              <span className={cx("block text-2xl font-semibold tabular-nums", on ? "text-accent" : "text-fg")}>{tickets.filter((t) => t.status === s).length}</span>
              <span className="mt-1 block text-xs capitalize text-mut">{s}</span>
            </button>
          );
        })}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mut">
            {filter ? <>Showing <b className="font-medium capitalize text-fg">{filter}</b> tickets</> : "All tickets, newest first"}
            {filter && <button onClick={() => setFilter("")} className="ml-2 font-medium text-accent hover:underline">Clear filter</button>}
          </p>
          <Link href="/support/new" className={button()}>+ Open Ticket</Link>
        </div>
        <DataTable columns={["Ticket ID", "Department", "Subject", "Status", "Last Update"]} rows={tickets.filter((t) => !filter || t.status === filter).map((t) => ({
          key: t.id, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.department, t.subject, t.status, t.updated],
          cells: [<Link key="i" href={`/support/${t.id}`} className="font-mono font-medium text-accent hover:underline">{t.id}</Link>, t.department, <Link key="s" href={`/support/${t.id}`} className="font-medium hover:text-accent">{t.subject}</Link>, <Status key="t" value={t.status} />, dateTime(t.updated)],
        }))} />
      </Card>
    </>
  );
}
