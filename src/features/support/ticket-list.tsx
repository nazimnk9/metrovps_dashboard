"use client";
import Link from "next/link";
import { useState } from "react";
import { button, Card, cx, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { dateTime, TICKET_STATUSES } from "@/lib/catalog";
import type { Ticket } from "@/lib/types";

const TONE: Record<string, string> = {
  pending: "text-warn", "customer reply": "text-accent", answered: "text-ok", "in progress": "text-accent", "on hold": "text-bad", closed: "text-mut",
};

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  const [filter, setFilter] = useState("");
  return (
    <>
      <div className="stagger mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {TICKET_STATUSES.map((s) => {
          const on = filter === s;
          return (
            <button key={s} aria-pressed={on} onClick={() => setFilter(on ? "" : s)}
              className={cx("glass spot rounded-2xl p-4 text-left transition duration-200 hover:-translate-y-1", on && "border-accent! ring-1 ring-accent/25")}>
              <span className={cx("block text-3xl font-extrabold tabular-nums", on ? "text-accent" : TONE[s])}>{tickets.filter((t) => t.status === s).length}</span>
              <span className="mt-1 block text-xs font-bold capitalize text-mut">{s}</span>
              <span className={cx("mt-2.5 block h-1 w-8 rounded-full transition-colors", on ? "bg-accent" : "bg-line")} />
            </button>
          );
        })}
      </div>
      <Card className="animate-rise">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mut">
            {filter ? <>Showing <b className="capitalize text-fg">{filter}</b> tickets</> : "All tickets, newest first"}
            {filter && <button onClick={() => setFilter("")} className="ml-2 font-bold text-accent hover:underline">Clear filter</button>}
          </p>
          <Link href="/support/new" className={button()}>+ Open Ticket</Link>
        </div>
        <DataTable columns={["Ticket ID", "Department", "Subject", "Status", "Last Update"]} rows={tickets.filter((t) => !filter || t.status === filter).map((t) => ({
          key: t.id, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.department, t.subject, t.status, t.updated],
          cells: [<Link key="i" href={`/support/${t.id}`} className="font-mono font-bold text-accent hover:underline">{t.id}</Link>, t.department, <Link key="s" href={`/support/${t.id}`} className="font-semibold hover:text-accent">{t.subject}</Link>, <Status key="t" value={t.status} />, dateTime(t.updated)],
        }))} />
      </Card>
    </>
  );
}
