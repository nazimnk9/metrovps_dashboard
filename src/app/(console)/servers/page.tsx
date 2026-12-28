import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { Flag } from "@/components/ui/flag";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Services" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { services } = (await account()).data;
  return (
    <>
      <PageHeader title="My Services" note={`${services.length} services`}><Link href="/deploy" className={button()}>+ Order New Service</Link></PageHeader>
      <Card>
        <DataTable columns={["Product/Service", "IP Address", "Pricing", "Next Due Date", "Status"]} rows={services.map((s) => ({
          key: s.id, search: `${s.plan} ${s.hostname} ${s.ip}`, sort: [s.plan, s.ip, s.price, s.nextDue, s.status],
          cells: [
            <span key="p" className="flex items-center gap-3"><Flag region={s.region} className="h-6 w-10 max-sm:hidden" /><span><b className="block">VPS - {s.plan}</b><Link href={`/servers/${s.id}`} className="break-all text-accent hover:underline">{s.hostname}</Link></span></span>,
            <span key="i" className="font-mono">{s.ip}</span>,
            <span key="m"><Taka value={s.price} className="text-base text-accent" /><span className="block text-xs capitalize text-mut">{s.cycle}</span></span>,
            date(s.nextDue),
            <Status key="s" value={s.status} />,
          ],
        }))} />
      </Card>
    </>
  );
}
