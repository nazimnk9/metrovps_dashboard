import { T } from "@/components/i18n";
import { Card, cx } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { dateTime, SNAPSHOT_LIMIT } from "@/lib/catalog";
import type { Service } from "@/lib/types";
import { createSnapshot, deleteSnapshot, restoreSnapshot } from "./actions";

const size = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`);

export function Snapshots({ service }: { service: Service }) {
  const used = service.snapshots.length;
  const full = used >= SNAPSHOT_LIMIT;
  return (
    <Card className="xl:col-span-8">
      <div className="mb-4">
        <h2 className="text-base font-semibold"><T>Snapshots</T></h2>
        <p className="mt-0.5 text-xs text-mut">{used} <T>of</T> {SNAPSHOT_LIMIT} <T>used · restore a copy of the disk to roll this server back</T></p>
      </div>

      {used ? (
        <ul className="divide-y divide-line">
          {service.snapshots.map((snap) => (
            <li key={snap.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-raise text-mut"><Icon d={ICONS.history} className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="break-words text-sm font-medium"><T>{snap.label}</T></span>
                  <span className={cx("rounded-md px-1.5 py-0.5 text-[11px] font-medium capitalize", snap.trigger === "auto" ? "bg-accent/10 text-accent" : "bg-raise text-mut")}>{snap.trigger}</span>
                </span>
                <span className="mt-0.5 block text-xs text-mut">{dateTime(snap.createdAt)} · {size(snap.sizeMb)}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 max-sm:w-full max-sm:justify-end">
                <ActionForm action={restoreSnapshot} hidden={{ id: service.id, snapshotId: snap.id }} submit="Restore" variant="ghost" small
                  confirm={`Restore ${service.hostname} to “${snap.label}”? Anything written since that snapshot is lost.`} />
                <ActionForm action={deleteSnapshot} hidden={{ id: service.id, snapshotId: snap.id }} submit="Delete" variant="danger" small
                  confirm={`Delete the snapshot “${snap.label}”? This cannot be undone.`} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-mut"><T>No snapshots yet. Create one before an upgrade so you can roll back.</T></p>
      )}

      <div className="mt-4 border-t border-line pt-4">
        {full ? (
          <p className="text-sm text-mut"><T>Snapshot limit reached. Delete an old snapshot to free a slot.</T></p>
        ) : (
          <ActionForm action={createSnapshot} hidden={{ id: service.id }} submit="Create Snapshot" reset
            fields={[{ name: "label", label: "Snapshot name", placeholder: "Before upgrade", hint: "A short note so you know what this copy is for.", wide: true }]} />
        )}
      </div>
    </Card>
  );
}
