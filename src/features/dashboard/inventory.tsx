import Link from "next/link";
import { Card, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { date } from "@/lib/catalog";
import { resourceKind } from "@/lib/resources";
import type { Account } from "@/lib/types";

/** Every server, volume, domain and product on the account in one table. */
export function Inventory({ data }: { data: Account }) {
  const rows = [
    ...data.services.map((s) => ({ id: s.id, name: s.hostname, type: "Server", status: s.status as string, at: s.nextDue, href: `/servers/${s.id}` as const })),
    ...data.volumes.map((v) => ({ id: v.id, name: v.name, type: "Volume", status: v.serviceId ? "attached" : "available", at: v.created, href: "/volumes" as const })),
    ...data.domains.map((d) => ({ id: d.name, name: d.name, type: "Domain", status: d.status as string, at: d.registered, href: "/domains" as const })),
    ...data.resources.map((r) => ({ id: r.id, name: r.name, type: resourceKind(r.kind)?.title ?? r.kind, status: r.status === "active" ? "active" : "off", at: r.created, href: `/cloud/${r.kind}` as const })),
  ];
  return (
    <Card title="Inventory" note="Every resource on the account">
      <DataTable name="inventory" columns={["Name", "Type", "Status", "Date"]} rows={rows.map((r) => ({
        key: r.id, tag: r.type, search: `${r.name} ${r.type}`, sort: [r.name, r.type, r.status, r.at],
        cells: [<Link key="n" href={r.href} className="font-bold hover:text-accent">{r.name}</Link>, r.type, <Status key="s" value={r.status} />, date(r.at)],
      }))} />
    </Card>
  );
}
