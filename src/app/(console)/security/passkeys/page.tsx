import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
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
      <PageHeader eyebrow="Security" title="Passkeys" note="Manage secure passwordless sign-in for your account." />
      <p className="mb-4 flex animate-rise items-start gap-2.5 rounded-lg border border-accent/25 bg-accent/5 p-3.5 text-sm font-medium text-accent">
        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 text-[11px] font-semibold">i</span>
        Passkeys let you sign in with your device&apos;s biometrics, PIN or a security key instead of a password.
      </p>
      <div className="stagger grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold">Add passkey</h2>
          <p className="mb-4 mt-1 text-sm text-mut">Confirm your current password before registering a new passkey.</p>
          <ActionForm action={addPasskey} submit="Add passkey" reset fields={[{ name: "name", label: "Device name", placeholder: "My laptop", wide: true }, { name: "password", type: "password", label: "Current password", wide: true }]} />
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Your passkeys</h2>
            <span className="rounded-md bg-raise px-2 py-0.5 font-mono text-xs font-medium text-mut">{passkeys.length}</span>
          </div>
          <ul className="space-y-2.5">
            {passkeys.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-panel p-3.5">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 11a6 6 0 0 1 12 0v3M9 11a3 3 0 0 1 6 0v5M12 11v9M6 15v2M18 17v1" /></svg>
                  </span>
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{k.name}</span><span className="text-xs text-mut">Added {date(k.added)}</span></span>
                </span>
                <ActionForm action={removePasskey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the passkey "${k.name}"?`} />
              </li>
            ))}
            {!passkeys.length && <li className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-mut">No passkeys registered yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
