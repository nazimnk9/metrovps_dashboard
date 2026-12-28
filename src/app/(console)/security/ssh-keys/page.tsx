import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { addSshKey, removeSshKey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "SSH Keys" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { sshKeys } = (await account()).data;
  return (
    <>
      <PageHeader title="SSH Keys" note="Public keys you can install on new servers." />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Add a key</h2>
          <ActionForm action={addSshKey} submit="Add SSH Key" reset fields={[{ name: "name", label: "Name", wide: true }, { name: "publicKey", type: "textarea", label: "Public key", placeholder: "ssh-ed25519 AAAA…", rows: 4 }]} />
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-bold">Your keys</h2>
          <ul className="space-y-2">
            {sshKeys.map((k) => (
              <li key={k.id} className="rounded-2xl bg-panel/70 p-3">
                <div className="flex items-center justify-between gap-3"><b>{k.name}</b><ActionForm action={removeSshKey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the key "${k.name}"?`} /></div>
                <p className="truncate font-mono text-xs text-mut">{k.publicKey}</p><p className="text-xs text-mut">Added {date(k.added)}</p>
              </li>
            ))}
            {!sshKeys.length && <li className="text-sm text-mut">No SSH keys yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
