import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { confirmCode, sendCode, submitKyc } from "@/features/verification/actions";
import { date } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Verification" };

export default async function Page() {
  const { user, data } = await loadAccount();
  const v = data.verification;
  const contacts = [["email", "Email address", user.email], ["mobile", "Mobile number", data.profile.mobile || "—"]] as const;
  return (
    <>
      <PageHeader eyebrow="Account" title="Verification" note="Confirm how we can reach you and who you are." />
      <div className="grid items-start gap-5 xl:grid-cols-3">
        {contacts.map(([channel, title, value]) => (
          <Card key={channel} title={title} note={value} actions={<Status value={v[channel] ? "verified" : "pending"} />}>
            {v[channel] ? null : (
              <div className="space-y-5">
                <ActionForm action={sendCode} hidden={{ channel }} submit="Send code" variant="ghost" />
                <ActionForm action={confirmCode} hidden={{ channel }} submit="Verify" fields={[{ name: "code", type: "code", label: "6 digit code", wide: true }]} />
              </div>
            )}
          </Card>
        ))}
        <Card title="National ID" note="Demo: do not upload a real NID" actions={<Status value={v.kyc ? "pending" : "not sent"} />}>
          {v.kyc ? (
            <dl className="rows text-sm"><div><dt><T>Name</T></dt><dd>{v.kyc.name}</dd></div><div><dt><T>NID</T></dt><dd>•••• {v.kyc.last4}</dd></div><div><dt><T>Submitted</T></dt><dd>{date(v.kyc.at)}</dd></div></dl>
          ) : (
            <ActionForm action={submitKyc} submit="Submit for review" fields={[
              { name: "fullName", label: "Name as on NID", wide: true }, { name: "nid", label: "NID number", wide: true },
              { name: "front", type: "file", label: "Front side", accept: ".jpg,.jpeg,.png,.pdf", wide: true }, { name: "back", type: "file", label: "Back side", accept: ".jpg,.jpeg,.png,.pdf", wide: true },
            ]} />
          )}
        </Card>
      </div>
    </>
  );
}
