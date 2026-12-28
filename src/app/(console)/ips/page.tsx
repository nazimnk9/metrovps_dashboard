import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Flag } from "@/components/ui/flag";
import { ICONS } from "@/components/ui/icon";
import { orderIp, releaseIp } from "@/features/platform/actions";
import { setPtr } from "@/features/services/actions";
import { EXTRA_IP_PRICE, money, REGIONS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "IP Addresses" };

export default async function Page() {
  const { ips } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Compute" title="IP addresses" note="Order extra addresses and set reverse DNS (PTR).">
        <Drawer label="Order IP" icon={ICONS.plus} note={`${money(EXTRA_IP_PRICE)} per month (sample price)`}>
          <ActionForm action={orderIp} submit="Order address" fields={[{ name: "region", type: "select", label: "Region", options: REGIONS, wide: true }]} />
        </Drawer>
      </PageHeader>
      <Stats items={[
        { label: "IP addresses", value: ips.length, icon: ICONS.network },
        { label: "Bangladesh", value: ips.filter((i) => i.location === "Bangladesh").length, icon: ICONS.globe, tone: "bg-ok/12 text-ok" },
        { label: "Singapore", value: ips.filter((i) => i.location === "Singapore").length, icon: ICONS.globe },
        { label: "Extra addresses", value: ips.filter((i) => i.extra).length, icon: ICONS.plus, tone: "bg-warn/12 text-warn" },
      ]} />
      <Card>
        <DataTable name="ip-addresses" columns={["Location", "Address", "Reverse DNS (PTR)", "Verify", "Actions"]} rows={ips.map((ip) => ({
          key: ip.address, tag: ip.location, search: `${ip.address} ${ip.ptr} ${ip.location}`, sort: [ip.location, ip.address, ip.ptr, "", ""],
          cells: [
            <span key="l" className="flex items-center gap-2"><Flag region={ip.location} className="h-5 w-8" />{ip.location}</span>,
            <b key="a" className="font-mono text-xs">{ip.address}</b>,
            <span key="p" className="break-all font-mono text-xs">{ip.ptr}</span>,
            <a key="v" className="text-xs font-bold text-accent hover:underline" target="_blank" rel="noreferrer" href={`https://mxtoolbox.com/SuperTool.aspx?action=ptr%3a${ip.address}`}><T>MxToolbox</T></a>,
            <span key="x" className="flex flex-wrap gap-2">
              <Drawer label="Edit PTR" small variant="ghost" title={ip.address}><ActionForm action={setPtr} hidden={{ address: ip.address }} submit="Save PTR" fields={[{ name: "ptr", label: "Reverse DNS (PTR)", value: ip.ptr, wide: true }]} /></Drawer>
              {ip.extra && <ActionForm action={releaseIp} hidden={{ address: ip.address }} submit="Release" variant="danger" small confirm={`Release ${ip.address}?`} />}
            </span>,
          ],
        }))} />
      </Card>
    </>
  );
}
