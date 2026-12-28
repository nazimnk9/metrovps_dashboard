import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, Empty, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { addWebhook, createToken, removeWebhook, revokeToken } from "@/features/platform/actions";
import { date, WEBHOOK_EVENTS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "API & Webhooks" };

export default async function Page() {
  const { tokens, webhooks } = (await loadAccount()).data;
  const row = "flex flex-wrap items-center gap-3 rounded-xl bg-raise px-4 py-3 text-sm";
  return (
    <>
      <PageHeader eyebrow="Security" title="API and webhooks" note="Personal access tokens and event notifications. Demo entries do not grant real API access." />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="Access tokens" actions={<Drawer label="New token" small icon={ICONS.plus} keepOpen><ActionForm action={createToken} submit="Create token" reset fields={[{ name: "name", label: "Name", placeholder: "CI pipeline", wide: true }, { name: "scope", type: "select", label: "Scope", options: ["Read only", "Read and write"], wide: true }]} /></Drawer>}>
          {tokens.length ? <ul className="space-y-2">{tokens.map((t) => (
            <li key={t.id} className={row}><span className="mr-auto min-w-0"><b className="block">{t.name}</b><span className="font-mono text-xs text-mut">{t.preview} · {t.scope} · {date(t.created)}</span></span><ActionForm action={revokeToken} hidden={{ id: t.id }} submit="Revoke" variant="danger" small confirm={`Revoke ${t.name}?`} /></li>
          ))}</ul> : <Empty><T>No tokens yet.</T></Empty>}
        </Card>
        <Card title="Webhooks" actions={<Drawer label="Add webhook" small icon={ICONS.plus}><ActionForm action={addWebhook} submit="Save webhook" reset fields={[{ name: "url", label: "Endpoint URL", placeholder: "https://example.com/hooks", wide: true }, { name: "event", type: "select", label: "Event", options: WEBHOOK_EVENTS, wide: true }]} /></Drawer>}>
          {webhooks.length ? <ul className="space-y-2">{webhooks.map((w) => (
            <li key={w.id} className={row}><span className="mr-auto min-w-0"><b className="block break-all">{w.url}</b><span className="font-mono text-xs text-mut">{w.event}</span></span><ActionForm action={removeWebhook} hidden={{ id: w.id }} submit="Remove" variant="danger" small /></li>
          ))}</ul> : <Empty><T>No webhooks yet.</T></Empty>}
        </Card>
      </div>
    </>
  );
}
