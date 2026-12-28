import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { StatTile } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Flag } from "@/components/ui/flag";
import { Icon, ICONS } from "@/components/ui/icon";
import { date } from "@/lib/catalog";
import type { Service } from "@/lib/types";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Services" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

const perMonth = (s: Service) => (s.cycle === "monthly" ? s.price : s.cycle === "yearly" ? s.price / 12 : s.price * 730);

export default async function Page() {
  const { services } = (await account()).data;
  const running = services.filter((s) => s.status === "running").length;
  const monthly = Math.round(services.reduce((n, s) => n + perMonth(s), 0));
  const next = [...services].sort((a, b) => a.nextDue.localeCompare(b.nextDue))[0];

  return (
    <>
      <PageHeader eyebrow="Services" title="My Services" note={`${services.length} services · ${running} running`}>
        <a href="/api/export/services" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> Export CSV</a>
        <Link href="/deploy" className={button()}><Icon d={ICONS.plus} className="size-4" /> Order New Service</Link>
      </PageHeader>

      <div className="stagger mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total services" value={services.length} icon={ICONS.server} />
        <StatTile label="Running now" value={running} icon={ICONS.activity} tone="bg-ok/12 text-ok" />
        <StatTile label="Est. monthly" value={<Taka value={monthly} className="text-2xl" />} icon={ICONS.card} tone="bg-warn/12 text-warn" />
        <StatTile label="Next renewal" value={<span className="text-lg">{next ? date(next.nextDue) : "—"}</span>} icon={ICONS.clock} tone="bg-sky/15 text-accent" />
      </div>

      <Card className="animate-rise">
        <DataTable columns={["Product/Service", "IP Address", "Pricing", "Next Due Date", "Status"]} rows={services.map((s) => ({
          key: s.id, search: `${s.plan} ${s.hostname} ${s.ip} ${s.os}`, sort: [s.plan, s.ip, s.price, s.nextDue, s.status],
          cells: [
            <span key="p" className="flex items-center gap-3">
              <Flag region={s.region} className="h-7 w-11 max-sm:hidden" />
              <span className="min-w-0">
                <b className="block">VPS - {s.plan}</b>
                <Link href={`/servers/${s.id}`} className="break-all text-sm font-semibold text-accent hover:underline">{s.hostname}</Link>
              </span>
            </span>,
            <span key="i" className="font-mono text-xs sm:text-sm">{s.ip}</span>,
            <span key="m"><Taka value={s.price} className="text-base text-accent" /><span className="block text-xs capitalize text-mut">{s.cycle}</span></span>,
            date(s.nextDue),
            <span key="s" className="flex flex-wrap items-center gap-2"><Status value={s.status} /><Link href={`/servers/${s.id}`} className="text-xs font-bold text-accent hover:underline">Manage</Link></span>,
          ],
        }))} />
      </Card>
    </>
  );
}
