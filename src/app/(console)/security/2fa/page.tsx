import type { Metadata } from "next";
import QRCode from "qrcode";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { setTwoFactor } from "@/features/security/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Two-Factor Authentication" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { user, data } = await account();
  const { enabled, secret } = data.twoFactor;
  const uri = `otpauth://totp/MetroVPS:${encodeURIComponent(user.email)}?secret=${secret}&issuer=MetroVPS`;
  const qr = enabled ? "" : `data:image/svg+xml;base64,${Buffer.from(await QRCode.toString(uri, { type: "svg", margin: 1 })).toString("base64")}`;
  const code = <ActionForm key={String(enabled)} action={setTwoFactor} hidden={{ enabled: String(!enabled) }} variant={enabled ? "danger" : "primary"}
    submit={enabled ? "Disable Two-Factor Authentication" : "Enable Two-Factor Authentication"} fields={[{ name: "code", type: "code", label: "Enter the 6-digit code from the app", wide: true }]} />;
  return (
    <>
      <PageHeader title="Two-Factor Authentication"><Status value={enabled ? "active" : "disabled"} /></PageHeader>
      {enabled ? <Card>{code}</Card> : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold">Setup Instructions</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Download an authenticator app (Google, Microsoft, Authy or OneAuth).</li>
              <li>Tap &quot;+&quot; in the app and scan the QR code.</li>
              <li>Enter the 6-digit code to finish.</li>
            </ol>
            <div className="rounded-2xl bg-accent/10 p-4"><p className="text-sm font-bold">Can&apos;t scan? Enter this key manually:</p><p className="mt-2 break-all font-mono text-sm">{secret}</p></div>
            <p className="rounded-2xl bg-warn/10 p-3 text-sm">Keep the key somewhere safe. Contact support if you lose access to your authenticator.</p>
          </Card>
          <Card className="text-center">
            <h2 className="mb-3 text-lg font-bold">Scan QR Code</h2>
            <img src={qr} alt="QR code for your authenticator app" width={220} height={220} className="mx-auto mb-4 animate-pop rounded-2xl bg-white p-2" />
            <div className="text-left">{code}</div>
          </Card>
        </div>
      )}
    </>
  );
}
