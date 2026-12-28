import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { CopyButton } from "@/components/ui/copy-button";
import { addIp, removeIp, rotateKey, setApiActive } from "@/features/b2b/actions";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B API Settings" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { api } = (await account()).data;
  return (
    <>
      <PageHeader title="B2B API Settings" note="Manage your B2B API key and IP whitelist."><Link href="/b2b" className={button("ghost")}>← Back to B2B Dashboard</Link></PageHeader>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-3"><h2 className="text-lg font-bold">API Key</h2><Status value={api.active ? "active" : "closed"} /></div>
          <p className="text-sm text-mut">Key (send as <code className="text-accent">X-B2B-API-Key</code>)</p>
          <div className="flex gap-2"><input readOnly value={api.key} aria-label="API key" className="min-w-0 flex-1 rounded-xl border border-line bg-raise px-3 font-mono text-xs" /><CopyButton value={api.key} /></div>
          <p className="text-xs text-mut">The API secret is shown only once right after you rotate the key. Use it as the <code className="text-accent">X-B2B-API-Secret</code> header.</p>
          <p className="text-sm"><b>Last Used:</b> {dateTime(api.lastUsed)}<br /><b>Created:</b> {dateTime(api.created)}</p>
          <div className="flex flex-wrap items-start gap-3 border-t border-line pt-4">
            <ActionForm action={rotateKey} submit="Rotate Key" confirm="The current key stops working immediately." />
            <ActionForm key={String(api.active)} action={setApiActive} hidden={{ active: String(!api.active) }} submit={api.active ? "Deactivate" : "Activate"} variant={api.active ? "danger" : "ghost"} confirm={api.active ? "API calls with this key will be rejected." : undefined} />
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-bold">IP Whitelist</h2>
          {api.whitelist.length === 0 && <p className="text-sm text-mut">All IPs are allowed (whitelist is empty).</p>}
          <ul className="space-y-2">
            {api.whitelist.map((ip) => (
              <li key={ip} className="flex items-center justify-between gap-3 rounded-2xl bg-panel/70 px-3 py-2 font-mono text-sm">
                <span className="break-all">{ip}</span><ActionForm action={removeIp} hidden={{ ip }} submit="Remove" variant="danger" small />
              </li>
            ))}
          </ul>
          <ActionForm action={addIp} submit="Add IP" reset fields={[{ name: "ip", placeholder: "IPv4/IPv6 address", hint: "Leave the whitelist empty to allow all IPs.", wide: true }]} />
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="text-lg font-bold">WHMCS Module</h2>
        <p className="text-sm text-mut">Official WHMCS module to integrate the MetroVPS B2B API into your billing system. Add the repository and API documentation links when connecting the backend.</p>
      </Card>
    </>
  );
}
