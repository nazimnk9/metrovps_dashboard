import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { changePassword } from "@/features/security/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Change Password" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  await account();
  return (
    <>
      <PageHeader title="Change Password" />
      <Card>
        <ActionForm action={changePassword} submit="Save changes" reset fields={[
          { name: "current", type: "password", label: "Old Password", wide: true }, { name: "password", type: "password", label: "New Password", rules: true, wide: true }, { name: "confirm", type: "password", label: "Retype New Password", wide: true },
        ]} />
      </Card>
    </>
  );
}
