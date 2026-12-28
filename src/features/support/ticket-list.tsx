import Link from "next/link";
import { Card, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { dateTime } from "@/lib/catalog";
import type { Ticket } from "@/lib/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  return (
    <Card>
      <DataTable name="tickets" empty="No tickets yet." columns={["Ticket", "Subject", "Department", "Status", "Last update"]} rows={tickets.map((t) => ({
        key: t.id, tag: t.status, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.subject, t.department, t.status, t.updated],
        details: [["Priority", t.priority], ["Related Service", t.service], ["Conversation", <span key="m" className="block whitespace-pre-wrap">{t.messages.at(-1)?.body}</span>]],
        cells: [<Link key="i" href={`/support/${t.id}`} className="font-mono font-bold text-accent hover:underline">{t.id}</Link>, <Link key="s" href={`/support/${t.id}`} className="font-bold hover:text-accent">{t.subject}</Link>, t.department, <Status key="t" value={t.status} />, dateTime(t.updated)],
      }))} />
    </Card>
  );
}
