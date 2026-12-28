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
      <div className="stagger mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {TICKET_STATUSES.map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(filter === s ? "" : s)}
            className={cx("glass rounded-2xl p-4 text-left transition hover:-translate-y-1", filter === s && "border-accent! bg-accent/10")}>
            <span className="block text-2xl font-extrabold">{tickets.filter((t) => t.status === s).length}</span>
            <span className="text-xs font-bold capitalize text-mut">{s}</span>
          </button>
        ))}
      </div>
      <Card>
        <div className="mb-3 flex justify-end"><Link href="/support/new" className={button()}>+ Open Ticket</Link></div>
        <DataTable columns={["Ticket ID", "Department", "Subject", "Status", "Last Update"]} rows={tickets.filter((t) => !filter || t.status === filter).map((t) => ({
          key: t.id, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.department, t.subject, t.status, t.updated],
          cells: [<Link key="i" href={`/support/${t.id}`} className="font-bold text-accent hover:underline">{t.id}</Link>, t.department, <Link key="s" href={`/support/${t.id}`} className="hover:text-accent">{t.subject}</Link>, <Status key="t" value={t.status} />, dateTime(t.updated)],
        }))} />
      </Card>
    </>
  );
}
