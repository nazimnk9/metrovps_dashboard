import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, Empty, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { addPasskey, removePasskey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Passkeys" };

export default async function Page() {
  const user = await requireUser();
  const { passkeys } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Security" title="Passkeys" note="Sign in with your device's biometrics, PIN or a security key.">
        <Drawer label="Add passkey" icon={ICONS.plus} note="Confirm your current password first.">
          <ActionForm action={addPasskey} submit="Add passkey" reset fields={[{ name: "name", label: "Device name", placeholder: "My laptop", wide: true }, { name: "password", type: "password", label: "Current password", wide: true }]} />
        </Drawer>
      </PageHeader>
      {!passkeys.length && <Empty><T>No passkeys registered yet.</T></Empty>}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {passkeys.map((k) => (
          <li key={k.id}>
            <Card title={k.name} note={`Added ${date(k.added)}`}><ActionForm action={removePasskey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the passkey "${k.name}"?`} /></Card>
          </li>
        ))}
      </ul>
    </>
  );
}
