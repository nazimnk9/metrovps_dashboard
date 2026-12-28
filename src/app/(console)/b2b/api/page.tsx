import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon, ICONS } from "@/components/ui/icon";
import { addIp, removeIp, rotateKey, setApiActive } from "@/features/b2b/actions";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B API Settings" };

export default async function Page() {
  const user = await requireUser();
  const { api } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="B2B" title="B2B API Settings" note="Manage your B2B API key and IP whitelist.">
        <Link href="/b2b" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> Back to B2B Dashboard</Link>
      </PageHeader>
      <div className="stagger grid items-start gap-4 xl:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-3"><h2 className="text-lg font-bold">API Key</h2><Status value={api.active ? "active" : "closed"} /></div>
          <p className="text-sm text-mut">Key (send as <code className="rounded-md bg-raise px-1.5 py-0.5 font-mono text-xs text-accent">X-B2B-API-Key</code>)</p>
          <div className="flex gap-2">
            <input readOnly value={api.key} aria-label="API key" className="field min-w-0 flex-1 font-mono text-xs" />
            <CopyButton value={api.key} />
          </div>
          <p className="text-xs leading-relaxed text-mut">The API secret is shown only once right after you rotate the key. Use it as the <code className="rounded-md bg-raise px-1.5 py-0.5 font-mono text-accent">X-B2B-API-Secret</code> header.</p>
          <dl className="rows text-sm">
            <div><dt>Last used</dt><dd className="text-sm">{dateTime(api.lastUsed)}</dd></div>
            <div><dt>Created</dt><dd className="text-sm">{dateTime(api.created)}</dd></div>
          </dl>
          <div className="flex flex-wrap items-start gap-3 border-t border-line pt-4">
            <ActionForm action={rotateKey} submit="Rotate Key" confirm="The current key stops working immediately." />
            <ActionForm key={String(api.active)} action={setApiActive} hidden={{ active: String(!api.active) }} submit={api.active ? "Deactivate" : "Activate"} variant={api.active ? "danger" : "ghost"} confirm={api.active ? "API calls with this key will be rejected." : undefined} />
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">IP Whitelist</h2><span className="rounded-full bg-raise px-2.5 py-1 font-mono text-xs font-bold text-mut">{api.whitelist.length} / 20</span></div>
          {api.whitelist.length === 0 && <p className="rounded-2xl bg-raise/70 p-3 text-sm text-mut">All IPs are allowed (whitelist is empty).</p>}
          <ul className="space-y-2">
            {api.whitelist.map((ip) => (
              <li key={ip} className="flex items-center justify-between gap-3 rounded-2xl border border-line/70 bg-panel/60 px-3 py-2 font-mono text-sm">
                <span className="break-all">{ip}</span><ActionForm action={removeIp} hidden={{ ip }} submit="Remove" variant="danger" small />
              </li>
            ))}
          </ul>
          <ActionForm action={addIp} submit="Add IP" reset fields={[{ name: "ip", label: "IP address", placeholder: "IPv4/IPv6 address", hint: "Leave the whitelist empty to allow all IPs.", wide: true }]} />
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="text-lg font-bold">WHMCS Module</h2>
        <p className="mt-1 text-sm leading-relaxed text-mut">Official WHMCS module to integrate the MetroVPS B2B API into your billing system. Add the repository and API documentation links when connecting the backend.</p>
      </Card>
    </>
  );
}
