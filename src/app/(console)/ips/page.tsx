import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { StatTile } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Flag } from "@/components/ui/flag";
import { ICONS } from "@/components/ui/icon";
import { setPtr } from "@/features/services/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Manage IPs" };

export default async function Page() {
  const user = await requireUser();
  const { ips } = await backend().getAccount(user.id);
  const link = "rounded-lg border border-line bg-panel px-2.5 py-1 text-xs font-medium transition-colors hover:border-line-strong hover:text-accent";
  return (
    <>
      <PageHeader eyebrow="Services" title="Manage IPs" note="Set reverse DNS (PTR) for your addresses and verify them with third-party tools." />
      <div className="stagger mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="IP addresses" value={ips.length} icon={ICONS.network} />
        <StatTile label="Bangladesh" value={ips.filter((i) => i.location === "Bangladesh").length} icon={ICONS.globe} tone="bg-ok/12 text-ok" />
        <StatTile label="Singapore" value={ips.filter((i) => i.location === "Singapore").length} icon={ICONS.globe} tone="bg-sky/15 text-accent" />
        <StatTile label="Custom PTR" value={ips.filter((i) => !i.ptr.endsWith("in-addr.arpa.")).length} icon={ICONS.terminal} tone="bg-warn/12 text-warn" />
      </div>
      <Card className="animate-rise">
        <DataTable columns={["Location", "Address", "Reverse DNS (PTR)", "3rd Party Verification"]} rows={ips.map((ip) => ({
          key: ip.address, search: `${ip.address} ${ip.ptr} ${ip.location}`, sort: [ip.location, ip.address, ip.ptr, ip.address],
          cells: [
            <span key="l" className="flex items-center gap-2"><Flag region={ip.location} className="h-5 w-8" />{ip.location}</span>,
            <span key="a" className="font-mono text-xs font-semibold sm:text-sm">{ip.address}</span>,
            <details key="p" className="group text-left">
              <summary className="list-none font-mono text-xs font-semibold text-accent sm:text-sm">
                {ip.ptr} <span className="ml-1 inline-block rounded-md bg-accent/10 px-1.5 py-0.5 text-[10px] font-bold transition group-open:bg-accent group-open:text-white">Edit</span>
              </summary>
              <div className="mt-2 min-w-52 text-left"><ActionForm action={setPtr} hidden={{ address: ip.address }} submit="Save PTR" small fields={[{ name: "ptr", label: "Reverse DNS (PTR)", value: ip.ptr, wide: true }]} /></div>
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
