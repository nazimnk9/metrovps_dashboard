import { Meter } from "@/components/ui/chart";
import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { createTicket } from "@/features/support/actions";
import { QUOTAS, SNAPSHOT_LIMIT } from "@/lib/catalog";
import { RESOURCE_IDS, RESOURCES } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Limits & Quotas" };

function Quota({ label, used, max }: { label: string; used: number; max: number }) {
  return (
    <li>
      <p className="mb-1 flex justify-between gap-3 text-sm font-semibold"><span><T>{label}</T></span><span className="tabular-nums text-mut">{used} / {max}</span></p>
      <Meter value={used} max={max} label={label} />
    </li>
  );
}

export default async function Page() {
  const { data: a } = await loadAccount();
  const account: [string, number, number][] = [
    ["Servers", a.services.length, QUOTAS.servers], ["Volumes", a.volumes.length, QUOTAS.volumes], ["Firewalls", a.firewalls.length, QUOTAS.firewalls],
    ["Extra IP addresses", a.ips.filter((i) => i.extra).length, QUOTAS.extraIps], ["Alert rules", a.alertRules.length, QUOTAS.alertRules],
    ["Team members", a.members.length, QUOTAS.members], ["API tokens", a.tokens.length, QUOTAS.tokens], ["Webhooks", a.webhooks.length, QUOTAS.webhooks],
    ["Payment methods", a.paymentMethods.length, QUOTAS.paymentMethods], ["Pinned pages", a.pins.length, QUOTAS.pins],
    ...a.services.map((s): [string, number, number] => [`Snapshots on ${s.hostname}`, s.snapshots.length, SNAPSHOT_LIMIT]),
  ];
  const products = RESOURCE_IDS.map((k): [string, number, number] => [RESOURCES[k].title, a.resources.filter((r) => r.kind === k).length, QUOTAS.perProduct]).filter(([, used]) => used);

  return (
    <>
      <PageHeader eyebrow="Account" title="Limits and quotas" note="How much of each allowance you are using." />
      <div className="grid items-start gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <Card title="Account"><ul className="grid gap-4 sm:grid-cols-2">{account.map(([l, u, m]) => <Quota key={l} label={l} used={u} max={m} />)}</ul></Card>
          <Card title="Products in use" note={`Up to ${QUOTAS.perProduct} of each`}><ul className="grid gap-4 sm:grid-cols-2">{products.map(([l, u, m]) => <Quota key={l} label={l} used={u} max={m} />)}</ul></Card>
        </div>
        <Card className="xl:col-span-4" title="Request an increase" note="Opens a ticket for our sales team">
          <ActionForm action={createTicket} hidden={{ department: "Sales", priority: "Low", service: "None", subject: "Limit increase request" }} submit="Send request"
            fields={[{ name: "body", type: "textarea", label: "Which limit, and how much do you need?", rows: 5 }]} />
        </Card>
      </div>
    </>
  );
}
