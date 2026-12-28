import { Meter } from "@/components/ui/chart";
import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { setBudget } from "@/features/platform/actions";
import { EXTRA_IP_PRICE, money, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import { resourceKind } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Usage & Budget" };

export default async function Page() {
  const { services, volumes, ips, budget, resources } = (await loadAccount()).data;
  const lines = [
    ...services.map((s) => ({ label: s.hostname, kind: "Server", cost: Math.round(s.cycle === "monthly" ? s.price : s.cycle === "yearly" ? s.price / 12 : s.price * 730) })),
    ...volumes.map((v) => ({ label: v.name, kind: "Volume", cost: v.sizeGb * VOLUME_PRICE_PER_GB })),
    ...ips.filter((i) => i.extra).map((i) => ({ label: i.address, kind: "Extra IP", cost: EXTRA_IP_PRICE })),
    ...resources.filter((r) => r.status === "active").map((r) => ({ label: r.name, kind: resourceKind(r.kind)?.title ?? r.kind, cost: resourceKind(r.kind)?.price?.(r.props) ?? 0 })).filter((l) => l.cost > 0),
  ].sort((a, b) => b.cost - a.cost);
  const total = lines.reduce((n, l) => n + l.cost, 0);
  const used = budget ? Math.round((total / budget) * 100) : 0;
  return (
    <>
      <PageHeader eyebrow="Billing" title="Usage and budget" note="Estimated monthly cost of everything that is running." />
      <Stats items={[
        { label: "Estimated month", value: <Taka value={total} />, icon: ICONS.card },
        { label: "Estimated year", value: <Taka value={total * 12} />, icon: ICONS.history },
        { label: "Budget", value: <Taka value={budget} />, icon: ICONS.wallet, tone: "bg-ok/12 text-ok" },
        { label: "Budget used", value: budget ? `${used}%` : "—", icon: ICONS.activity, tone: used > 100 ? "bg-bad/12 text-bad" : "bg-warn/12 text-warn", note: used > 100 ? `Over by ${money(total - budget)}` : undefined },
      ]} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card title="Cost by resource">
          <ul className="space-y-4">
            {lines.map((l) => (
              <li key={`${l.kind}-${l.label}`}>
                <p className="mb-1.5 flex justify-between gap-3 text-sm"><span className="min-w-0 truncate"><b><T>{l.label}</T></b> <span className="text-mut">· {l.kind}</span></span><Taka value={l.cost} /></p>
                <Meter value={l.cost} max={lines[0]!.cost} label={l.label} neutral />
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Monthly budget">
          <ActionForm key={budget} action={setBudget} submit="Save budget" fields={[{ name: "budget", type: "number", label: "Budget (BDT)", value: String(budget), wide: true }]} />
        </Card>
      </div>
    </>
  );
}
