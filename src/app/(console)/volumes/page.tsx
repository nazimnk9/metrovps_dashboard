import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { attachVolume, createVolume, deleteVolume, growVolume } from "@/features/platform/actions";
import { date, money, REGIONS, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Volumes" };

export default async function Page() {
  const { volumes, services } = (await loadAccount()).data;
  const total = volumes.reduce((n, v) => n + v.sizeGb, 0);
  return (
    <>
      <PageHeader eyebrow="Compute" title="Storage volumes" note={`Extra NVMe disks you can move between servers. ${money(VOLUME_PRICE_PER_GB)} per GB each month (sample price).`}>
        <Drawer label="Create volume" icon={ICONS.plus}>
          <ActionForm action={createVolume} submit="Create volume" reset fields={[{ name: "name", label: "Name", placeholder: "db-data", wide: true }, { name: "sizeGb", type: "number", label: "Size (GB)", value: "50" }, { name: "region", type: "select", label: "Region", options: REGIONS }]} />
        </Drawer>
      </PageHeader>
      <Stats items={[
        { label: "Volumes", value: volumes.length, icon: ICONS.server },
        { label: "Total storage", value: `${total} GB`, icon: ICONS.activity },
        { label: "Attached", value: volumes.filter((v) => v.serviceId).length, icon: ICONS.check, tone: "bg-ok/12 text-ok" },
        { label: "Monthly cost", value: <Taka value={total * VOLUME_PRICE_PER_GB} />, icon: ICONS.card, tone: "bg-warn/12 text-warn" },
      ]} />
      <Card>
        <DataTable name="volumes" empty="No volumes yet." columns={["Name", "Size", "Region", "Attached to", "Created", "Actions"]} rows={volumes.map((v) => {
          const server = services.find((s) => s.id === v.serviceId);
          return {
            key: v.id, search: `${v.name} ${v.region} ${server?.hostname ?? ""}`, tag: server ? "attached" : "available",
            details: [["Monthly cost", money(v.sizeGb * VOLUME_PRICE_PER_GB)], ["ID", v.id]],
            sort: [v.name, v.sizeGb, v.region, server?.hostname ?? "", v.created, ""],
            cells: [
              <b key="n">{v.name}</b>, `${v.sizeGb} GB`, v.region,
              server ? server.hostname : <Status key="s" value="available" />, date(v.created),
              <Drawer key="a" label="Manage" small variant="ghost" title={v.name} note={`${v.sizeGb} GB · ${v.region}`}>
                <div className="space-y-8">
                  <ActionForm action={attachVolume} hidden={{ id: v.id }} submit="Save attachment" fields={[{ name: "serviceId", type: "select", label: "Attach to server", value: v.serviceId ?? "", wide: true, options: [{ value: "", label: "Detached" }, ...services.filter((s) => s.region === v.region).map((s) => ({ value: s.id, label: s.hostname }))] }]} />
                  <ActionForm action={growVolume} hidden={{ id: v.id }} submit="Resize" fields={[{ name: "sizeGb", type: "number", label: "New size (GB)", value: String(v.sizeGb + 10), wide: true }]} />
                  <ActionForm action={deleteVolume} hidden={{ id: v.id }} submit="Delete volume" variant="danger" confirm={`Delete ${v.name} and its data?`} />
                </div>
              </Drawer>,
            ],
          };
        })} />
      </Card>
    </>
  );
}
