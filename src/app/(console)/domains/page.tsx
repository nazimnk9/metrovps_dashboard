import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Domains" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { domains } = (await account()).data;
  return (
    <>
      <PageHeader title="My Domains"><Link href="/domains/register" className={button()}>+ Register Domain</Link></PageHeader>
      <Card>
        <DataTable columns={["Domain", "Reg. Date", "Next Due", "Status"]} rows={domains.map((d) => ({
          key: d.name, search: d.name, sort: [d.name, d.registered, d.nextDue, d.status],
          cells: [<b key="n">{d.name}</b>, date(d.registered), date(d.nextDue), <Status key="s" value={d.status} />],
        }))} />
      </Card>
    </>
  );
}
