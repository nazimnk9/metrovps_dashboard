import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Icon, ICONS } from "@/components/ui/icon";
import { addSshKey, removeSshKey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "SSH Keys" };

export default async function Page() {
  const user = await requireUser();
  const { sshKeys } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Security" title="SSH keys" note="Public keys you can install on new servers.">
        <Drawer label="Add key" icon={ICONS.plus}>
          <ActionForm action={addSshKey} submit="Add SSH key" reset fields={[{ name: "name", label: "Name", wide: true }, { name: "publicKey", type: "textarea", label: "Public key", placeholder: "ssh-ed25519 AAAA…", rows: 4 }]} />
        </Drawer>
      </PageHeader>
      <Card>
        <DataTable name="ssh-keys" empty="No SSH keys yet." columns={["Name", "Public key", "Added", "Actions"]} rows={sshKeys.map((k) => ({
          key: k.id, search: k.name, sort: [k.name, k.publicKey, k.added, ""],
          cells: [<b key="n">{k.name}</b>, <span key="p" className="block max-w-xs truncate font-mono text-xs text-mut">{k.publicKey}</span>, date(k.added), <ActionForm key="d" action={removeSshKey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the key "${k.name}"?`} />],
        }))} />
      </Card>
    </>
  );
}
