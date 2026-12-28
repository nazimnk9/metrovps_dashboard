import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { Flag } from "@/components/ui/flag";
import { setPtr } from "@/features/services/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Manage IPs" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { ips } = (await account()).data;
  const link = "rounded-lg border border-line px-2.5 py-1 text-xs font-bold transition hover:border-accent hover:text-accent";
  return (
    <>
      <PageHeader title="Manage IPs" note="Set reverse DNS (PTR) for your addresses." />
      <Card>
        <DataTable columns={["Location", "Address", "Reverse DNS (PTR)", "3rd Party Verification"]} rows={ips.map((ip) => ({
          key: ip.address, search: `${ip.address} ${ip.ptr} ${ip.location}`, sort: [ip.location, ip.address, ip.ptr, ip.address],
          cells: [
            <span key="l" className="flex items-center gap-2"><Flag region={ip.location} />{ip.location}</span>,
            <span key="a" className="font-mono">{ip.address}</span>,
            <details key="p">
              <summary className="list-none font-semibold text-accent">{ip.ptr} ✎</summary>
              <div className="mt-2 min-w-52 text-left"><ActionForm action={setPtr} hidden={{ address: ip.address }} submit="Save PTR" small fields={[{ name: "ptr", value: ip.ptr, wide: true }]} /></div>
            </details>,
            <span key="v" className="flex flex-wrap gap-2">
              <a className={link} target="_blank" rel="noreferrer" href={`https://mxtoolbox.com/SuperTool.aspx?action=ptr%3a${ip.address}`}>MxToolbox</a>
              <a className={link} target="_blank" rel="noreferrer" href="https://www.nslookup.io/reverse-ip-lookup/">NsLookup.io</a>
            </span>,
          ],
        }))} />
      </Card>
    </>
  );
}
