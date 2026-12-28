import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { inviteMember, removeMember, setMemberRole } from "@/features/platform/actions";
import { date, ROLES } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Team Members" };

export default async function Page() {
  const { members } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Account" title="Team members" note="Give colleagues a role on this account. In the demo, invitations are recorded only.">
        <Drawer label="Invite member" icon={ICONS.plus}><ActionForm action={inviteMember} submit="Send invite" reset fields={[{ name: "email", type: "email", label: "Email", wide: true }, { name: "role", type: "select", label: "Role", options: ROLES, value: "Developer", wide: true }]} /></Drawer>
      </PageHeader>
      <Card>
        <DataTable name="team" empty="You are the only member." columns={["Email", "Role", "Added", "Status", "Actions"]} rows={members.map((m) => ({
          key: m.id, tag: m.role, search: `${m.email} ${m.role}`, sort: [m.email, m.role, m.added, m.status, ""],
          cells: [
            <b key="e" className="break-all">{m.email}</b>, m.role, date(m.added), <Status key="s" value={m.status} />,
            <span key="a" className="flex flex-wrap gap-2">
              <Drawer label="Change role" small variant="ghost" title={m.email}><ActionForm action={setMemberRole} hidden={{ id: m.id }} submit="Save role" fields={[{ name: "role", type: "select", label: "Role", options: ROLES, value: m.role, wide: true }]} /></Drawer>
              <ActionForm action={removeMember} hidden={{ id: m.id }} submit="Remove" variant="danger" small confirm={`Remove ${m.email}?`} />
            </span>,
          ],
        }))} />
      </Card>
    </>
  );
}
