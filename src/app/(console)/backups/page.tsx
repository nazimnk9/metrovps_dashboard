import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { createSnapshot, deleteSnapshot, restoreSnapshot } from "@/features/services/actions";
import { dateTime, SNAPSHOT_LIMIT } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Backups" };

export default async function Page() {
  const { services } = (await loadAccount()).data;
  const snaps = services.flatMap((s) => s.snapshots.map((snap) => ({ s, snap }))).sort((a, b) => b.snap.createdAt.localeCompare(a.snap.createdAt));
  const mb = snaps.reduce((n, x) => n + x.snap.sizeMb, 0);
  return (
    <>
      <PageHeader eyebrow="Compute" title="Backups" note={`Snapshots from every server in one place. Up to ${SNAPSHOT_LIMIT} per server.`}>
        {services.length > 0 && (
          <Drawer label="New snapshot" icon={ICONS.plus}>
            <ActionForm action={createSnapshot} submit="Create snapshot" reset fields={[{ name: "id", type: "select", label: "Server", options: services.map((s) => ({ value: s.id, label: s.hostname })), wide: true }, { name: "label", label: "Snapshot name", placeholder: "Before upgrade", wide: true }]} />
          </Drawer>
        )}
      </PageHeader>
      <Stats items={[
        { label: "Snapshots", value: snaps.length, icon: ICONS.history },
        { label: "Storage used", value: `${(mb / 1024).toFixed(1)} GB`, icon: ICONS.server },
        { label: "Auto-backup on", value: `${services.filter((s) => s.autoBackup).length}/${services.length}`, icon: ICONS.refresh, tone: "bg-ok/12 text-ok" },
        { label: "Unprotected", value: services.filter((s) => !s.snapshots.length).length, icon: ICONS.shield, tone: "bg-warn/12 text-warn" },
      ]} />
      <Card>
        <DataTable name="backups" empty="No snapshots yet." columns={["Snapshot", "Server", "Created", "Size (MB)", "Type", "Actions"]} rows={snaps.map(({ s, snap }) => ({
          key: snap.id, tag: snap.trigger, search: `${snap.label} ${s.hostname}`, sort: [snap.label, s.hostname, snap.createdAt, snap.sizeMb, snap.trigger, ""],
          cells: [
            <b key="l"><T>{snap.label}</T></b>, <Link key="h" href={`/servers/${s.id}`} className="text-accent hover:underline">{s.hostname}</Link>, dateTime(snap.createdAt), snap.sizeMb,
            <span key="t" className="capitalize"><T>{snap.trigger === "auto" ? "Automatic" : "Manual"}</T></span>,
            <span key="a" className="flex flex-wrap gap-2">
              <ActionForm action={restoreSnapshot} hidden={{ id: s.id, snapshotId: snap.id }} submit="Restore" variant="ghost" small confirm={`Restore ${s.hostname} to “${snap.label}”? Newer data is lost.`} />
              <ActionForm action={deleteSnapshot} hidden={{ id: s.id, snapshotId: snap.id }} submit="Delete" variant="danger" small confirm={`Delete “${snap.label}”?`} />
            </span>,
          ],
        }))} />
      </Card>
    </>
  );
}
