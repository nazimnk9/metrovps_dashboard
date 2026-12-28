import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { addPasskey, removePasskey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Passkeys" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { passkeys } = (await account()).data;
  return (
    <>
      <PageHeader title="Passkeys" note="Manage secure passwordless sign-in for your account." />
      <p className="mb-4 rounded-2xl bg-accent/10 p-3 text-sm font-semibold text-accent">Passkeys let you sign in with your device&apos;s biometrics, PIN or a security key instead of a password.</p>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold">Add passkey</h2>
          <p className="mb-4 text-sm text-mut">Confirm your current password before registering a new passkey.</p>
          <ActionForm action={addPasskey} submit="+ Add passkey" reset fields={[{ name: "name", label: "Device name", placeholder: "My laptop", wide: true }, { name: "password", type: "password", label: "Current password", wide: true }]} />
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-bold">Your passkeys</h2>
          <ul className="space-y-2">
            {passkeys.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 rounded-2xl bg-panel/70 p-3">
                <span><b className="block">{k.name}</b><span className="text-xs text-mut">Added {date(k.added)}</span></span>
                <ActionForm action={removePasskey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the passkey "${k.name}"?`} />
              </li>
            ))}
            {!passkeys.length && <li className="text-sm text-mut">No passkeys registered yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
