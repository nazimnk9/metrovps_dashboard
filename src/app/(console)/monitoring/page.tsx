import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { addAlertRule, removeAlertRule } from "@/features/platform/actions";
import { ColumnChart } from "@/components/ui/chart";
import { loadAccount } from "@/server/account";

import { PLANS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Monitoring" };

export default async function Page() {
  const { services, alertRules } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Compute" title="Monitoring" note="Live load per server and the alerts watching it.">
        {services.length > 0 && (
          <Drawer label="New alert rule" icon={ICONS.plus}>
            <ActionForm action={addAlertRule} submit="Add rule" fields={[
              { name: "serviceId", type: "select", label: "Server", options: services.map((s) => ({ value: s.id, label: s.hostname })), wide: true },
              { name: "metric", type: "select", label: "Metric", options: [{ value: "cpu", label: "CPU" }, { value: "ram", label: "Memory" }, { value: "disk", label: "Disk" }] },
              { name: "threshold", type: "number", label: "Alert at or above (%)", value: "80" },
            ]} />
          </Drawer>
        )}
      </PageHeader>
      <div className="mb-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s) => (
          <Card key={s.id} title={<Link href={`/servers/${s.id}`} className="hover:text-accent">{s.hostname}</Link>} actions={<Status value={s.status} />}>
            <ColumnChart title="CPU" max={100} suffix="%" height={120} data={s.cpu.map((value, i) => ({ label: i === s.cpu.length - 1 ? "now" : `-${s.cpu.length - 1 - i}`, value }))} />
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["CPU", s.cpu.at(-1) ?? 0], ["Memory", s.ramUsed], ["Disk", s.diskUsed], ["Traffic", Math.min(100, Math.round(((s.trafficUsed ?? 0) / (PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth || 1)) * 100))]].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-raise py-2"><dt className="text-[11px] text-mut"><T>{label}</T></dt><dd className="font-bold tabular-nums">{value}%</dd></div>
              ))}
            </dl>
          </Card>
        ))}
      </div>
      <Card title="Alert rules">
        {alertRules.length ? (
          <ul className="space-y-2">
            {alertRules.map((r) => {
              const s = services.find((x) => x.id === r.serviceId);
              const value = !s ? 0 : r.metric === "cpu" ? s.cpu.at(-1) ?? 0 : r.metric === "ram" ? s.ramUsed : s.diskUsed;
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-raise px-4 py-3 text-sm">
                  <Status value={value >= r.threshold ? "firing" : "ok"} />
                  <span className="mr-auto"><b>{s?.hostname}</b> — {r.metric.toUpperCase()} ≥ {r.threshold}<T>% (now</T> {value}%)</span>
                  <ActionForm action={removeAlertRule} hidden={{ id: r.id }} submit="Remove" variant="danger" small />
                </li>
              );
            })}
          </ul>
        ) : <Empty><T>No alert rules yet.</T></Empty>}
      </Card>
    </>
  );
}
