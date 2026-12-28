import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { Tabs } from "@/components/ui/tabs";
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
        <Link href="/b2b" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> <T>Back to B2B Dashboard</T></Link>
      </PageHeader>
      <Tabs tabs={[
        { label: "API key", content: (
          <Card title="API key" note="Send it as the X-B2B-API-Key header" actions={<Status value={api.active ? "active" : "off"} />}>
            <div className="flex gap-2"><input readOnly value={api.key} aria-label="API key" className="field min-w-0 flex-1 font-mono text-xs" /><CopyButton value={api.key} /></div>
            <p className="my-3 text-xs text-mut"><T>The secret is shown only once, right after you rotate the key. Send it as X-B2B-API-Secret.</T></p>
            <dl className="rows mb-4 text-sm"><div><dt><T>Last used</T></dt><dd>{dateTime(api.lastUsed)}</dd></div><div><dt><T>Created</T></dt><dd>{dateTime(api.created)}</dd></div></dl>
            <div className="flex flex-wrap items-start gap-3">
              <ActionForm action={rotateKey} submit="Rotate key" confirm="The current key stops working immediately." />
              <ActionForm key={String(api.active)} action={setApiActive} hidden={{ active: String(!api.active) }} submit={api.active ? "Deactivate" : "Activate"} variant={api.active ? "danger" : "ghost"} confirm={api.active ? "API calls with this key will be rejected." : undefined} />
            </div>
          </Card>
        ) },
        { label: "IP whitelist", content: (
          <Card title="IP whitelist" note={`${api.whitelist.length} of 20 used. An empty list allows every IP.`}
            actions={<Drawer label="Add IP" small icon={ICONS.plus}><ActionForm action={addIp} submit="Add IP" reset fields={[{ name: "ip", label: "IP address", placeholder: "IPv4 or IPv6", wide: true }]} /></Drawer>}>
            {api.whitelist.length ? <ul className="space-y-2">{api.whitelist.map((ip) => (
              <li key={ip} className="flex items-center justify-between gap-3 rounded-xl bg-raise px-4 py-3 font-mono text-sm"><span className="break-all">{ip}</span><ActionForm action={removeIp} hidden={{ ip }} submit="Remove" variant="danger" small /></li>
            ))}</ul> : <Empty><T>All IPs are allowed.</T></Empty>}
          </Card>
        ) },
        { label: "WHMCS module", content: <Card title="WHMCS module"><p className="text-sm text-mut"><T>Official module to connect the MetroVPS B2B API to your billing system. Add the repository and documentation links when connecting the backend.</T></p></Card> },
      ]} />
    </>
  );
}
