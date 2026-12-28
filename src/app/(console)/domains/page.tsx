import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { StatTile } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Domains" };

export default async function Page() {
  const user = await requireUser();
  const { domains } = await backend().getAccount(user.id);
  const active = domains.filter((d) => d.status === "active").length;
  return (
    <>
      <PageHeader eyebrow="Domain" title="My Domains" note="Registrations, renewal dates and verification status.">
        <a href="/api/export/domains" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> Export CSV</a>
        <Link href="/domains/register" className={button()}><Icon d={ICONS.plus} className="size-4" /> Register Domain</Link>
      </PageHeader>
      <div className="stagger mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Domains" value={domains.length} icon={ICONS.globe} />
        <StatTile label="Active" value={active} icon={ICONS.shieldCheck} tone="bg-ok/12 text-ok" />
        <StatTile label="Pending" value={domains.length - active} icon={ICONS.clock} tone="bg-warn/12 text-warn" />
        <StatTile label="DNS zones" value={<Link href="/dns" className="text-accent hover:underline">Manage</Link>} icon={ICONS.server} tone="bg-sky/15 text-accent" />
      </div>
      <Card className="animate-rise">
        <DataTable columns={["Domain", "Reg. Date", "Next Due", "Status"]} rows={domains.map((d) => ({
          key: d.name, search: d.name, sort: [d.name, d.registered, d.nextDue, d.status],
          cells: [<b key="n" className="font-mono">{d.name}</b>, date(d.registered), date(d.nextDue), <Status key="s" value={d.status} />],
        }))} />
      </Card>
    </>
  );
}
