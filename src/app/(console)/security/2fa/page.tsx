import type { Metadata } from "next";
import QRCode from "qrcode";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { CopyButton } from "@/components/ui/copy-button";
import { setTwoFactor } from "@/features/security/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Two-Factor Authentication" };

const STEPS = [
  ["Get an authenticator app", "Use Google Authenticator, Microsoft Authenticator, Authy or OneAuth."],
  ["Scan the QR code", "Open the app, tap “+” and point the camera at the code on the right."],
  ["Confirm your first code", "Type the 6-digit code from the app to finish enabling 2FA."],
];

export default async function Page() {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  const { enabled, secret } = data.twoFactor;
  const uri = `otpauth://totp/MetroVPS:${encodeURIComponent(user.email)}?secret=${secret}&issuer=MetroVPS`;
  const qr = enabled ? "" : `data:image/svg+xml;base64,${Buffer.from(await QRCode.toString(uri, { type: "svg", margin: 1 })).toString("base64")}`;
  const code = <ActionForm key={String(enabled)} action={setTwoFactor} hidden={{ enabled: String(!enabled) }} variant={enabled ? "danger" : "primary"}
    submit={enabled ? "Disable Two-Factor Authentication" : "Enable Two-Factor Authentication"} fields={[{ name: "code", type: "code", label: "Enter the 6-digit code from the app", wide: true }]} />;
  return (
    <>
      <PageHeader eyebrow="Security" title="Two-Factor Authentication" note="Add a second step at sign-in so a stolen password is not enough.">
        <Status value={enabled ? "active" : "disabled"} />
      </PageHeader>
      {enabled ? (
        <Card className="max-w-2xl animate-rise">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-ok/12 text-ok"><span className="size-2 rounded-full bg-current" /></span>
            <div><h2 className="text-lg font-bold">Two-factor is on</h2><p className="text-sm text-mut">Sign-in asks for a code from your authenticator app.</p></div>
          </div>
          {code}
        </Card>
      ) : (
        <div className="stagger grid items-start gap-4 xl:grid-cols-2">
          <Card className="space-y-5">
            <h2 className="text-lg font-bold">Setup instructions</h2>
            <ol className="space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand to-brand-sky font-mono text-xs font-bold text-white">{i + 1}</span>
                  <span><b className="block">{title}</b><span className="text-sm text-mut">{text}</span></span>
                </li>
              ))}
            </ol>
            <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4">
              <p className="text-sm font-bold text-accent">Can&apos;t scan? Enter this key manually</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 break-all rounded-xl bg-panel px-3 py-2 font-mono text-sm ring-1 ring-line">{secret}</code>
                <CopyButton value={secret} />
              </div>
            </div>
            <p className="flex items-start gap-2.5 rounded-2xl border border-warn/25 bg-warn/8 p-3 text-sm"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-warn/15 text-[11px] font-bold text-warn">!</span>Keep the key somewhere safe. Contact support if you lose access to your authenticator.</p>
          </Card>
          <Card className="text-center">
            <h2 className="mb-3 text-lg font-bold">Scan QR code</h2>
            <img src={qr} alt="QR code for your authenticator app" width={220} height={220} className="mx-auto mb-5 animate-pop rounded-2xl bg-white p-3 shadow-soft ring-1 ring-line" />
            <div className="text-left">{code}</div>
          </Card>
        </div>
      )}
    </>
  );
}
