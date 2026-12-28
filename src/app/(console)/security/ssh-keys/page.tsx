import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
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
      <PageHeader eyebrow="Security" title="SSH Keys" note="Public keys you can install on new servers." />
      <div className="stagger grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Add a key</h2>
          <ActionForm action={addSshKey} submit="Add SSH Key" reset fields={[{ name: "name", label: "Name", wide: true }, { name: "publicKey", type: "textarea", label: "Public key", placeholder: "ssh-ed25519 AAAA…", rows: 4 }]} />
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Your keys</h2>
            <span className="rounded-full bg-raise px-2.5 py-1 font-mono text-xs font-bold text-mut">{sshKeys.length}</span>
          </div>
          <ul className="space-y-2.5">
            {sshKeys.map((k) => (
              <li key={k.id} className="rounded-2xl border border-line/70 bg-panel/60 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><Icon d={ICONS.key} className="size-4" /></span>
                    <b className="truncate">{k.name}</b>
                  </span>
                  <ActionForm action={removeSshKey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the key "${k.name}"?`} />
                </div>
                <p className="mt-2 truncate font-mono text-xs text-mut">{k.publicKey}</p>
                <p className="mt-0.5 text-xs text-mut">Added {date(k.added)}</p>
              </li>
            ))}
            {!sshKeys.length && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-mut">No SSH keys yet. Add one to install it when you deploy.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
