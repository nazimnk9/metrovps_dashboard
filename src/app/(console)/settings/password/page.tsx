import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { changePassword } from "@/features/security/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Change Password" };

export default async function Page() {
  const user = await requireUser();
  await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Account" title="Change Password" note="Use a password you don't reuse anywhere else." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]"><Card title="New password">
        <ActionForm action={changePassword} submit="Save changes" reset fields={[
          { name: "current", type: "password", label: "Old Password", wide: true }, { name: "password", type: "password", label: "New Password", rules: true, wide: true }, { name: "confirm", type: "password", label: "Retype New Password", wide: true },
        ]} />
      </Card>
      <Card title="Tips"><ul className="space-y-2 text-sm text-mut"><li><T>Use a password manager.</T></li><li><T>Never reuse a password.</T></li><li><T>Turn on two-factor sign-in.</T></li></ul></Card></div>
    </>
  );
}
