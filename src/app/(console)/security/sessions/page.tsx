import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { revokeSession } from "@/features/platform/actions";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Sessions" };

export default async function Page() {
  const { sessions } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Security" title="Sessions" note="Sample data. Removing an entry here does not sign a real device out until a backend tracks sessions.">
        {sessions.length > 1 && <ActionForm action={revokeSession} hidden={{ id: "others" }} submit="Remove all others" variant="danger" confirm="Remove every session except this one?" />}
      </PageHeader>
      <Card>
        <DataTable name="sessions" columns={["Device", "IP address", "Location", "Last seen", "Actions"]} rows={sessions.map((s) => ({
          key: s.id, search: `${s.device} ${s.ip} ${s.location}`, sort: [s.device, s.ip, s.location, s.seen, ""],
          cells: [<b key="d">{s.device}</b>, <span key="i" className="font-mono text-xs">{s.ip}</span>, s.location, dateTime(s.seen),
            s.current ? <Status key="c" value="active" /> : <ActionForm key="r" action={revokeSession} hidden={{ id: s.id }} submit="Remove" variant="danger" small />],
        }))} />
      </Card>
    </>
  );
}
