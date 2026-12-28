import { T } from "@/components/i18n";
import type { Route } from "next";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { setDomainAutoRenew } from "@/features/platform/actions";
import { setCancellation } from "@/features/resources/actions";
import { date, DOMAIN_PRICE, EXTRA_IP_PRICE, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import { resourceKind } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Renewals" };

interface Line { key: string; name: string; type: string; price: number; per: string; monthly: number; due?: string; href: Route; action?: React.ReactNode }

export default async function Page() {
  const { data } = await loadAccount();
  const link = (href: Route) => <Link href={href} className={button("ghost")}><T>Manage</T></Link>;
  const lines: Line[] = [
    ...data.services.map((s): Line => ({
      key: s.id, name: s.hostname, type: "Server", price: s.price, per: s.cycle, due: s.nextDue, href: `/servers/${s.id}` as Route,
      monthly: s.cancelAtEnd ? 0 : s.cycle === "yearly" ? s.price / 12 : s.cycle === "hourly" ? s.price * 720 : s.price,
      action: <ActionForm key={String(s.cancelAtEnd)} action={setCancellation} hidden={{ id: s.id, cancel: String(!s.cancelAtEnd) }} small variant="ghost" submit={s.cancelAtEnd ? "Keep" : "Cancel at period end"} confirm={s.cancelAtEnd ? undefined : `Schedule ${s.hostname} for cancellation?`} />,
    })),
    ...data.domains.map((d): Line => ({
      key: d.name, name: d.name, type: "Domain", price: DOMAIN_PRICE, per: "yearly", due: d.nextDue, href: "/domains", monthly: d.autoRenew ? DOMAIN_PRICE / 12 : 0,
      action: <ActionForm key={String(d.autoRenew)} action={setDomainAutoRenew} hidden={{ name: d.name, on: String(!d.autoRenew) }} small variant="ghost" submit={d.autoRenew ? "Turn auto-renew off" : "Turn auto-renew on"} />,
    })),
    ...data.volumes.map((v): Line => ({ key: v.id, name: v.name, type: "Volume", price: v.sizeGb * VOLUME_PRICE_PER_GB, per: "monthly", monthly: v.sizeGb * VOLUME_PRICE_PER_GB, href: "/volumes" })),
    ...data.ips.filter((i) => i.extra).map((i): Line => ({ key: i.address, name: i.address, type: "Extra IP", price: EXTRA_IP_PRICE, per: "monthly", monthly: EXTRA_IP_PRICE, href: "/ips" })),
    ...data.resources.flatMap((r): Line[] => {
      const spec = resourceKind(r.kind);
      const price = spec?.price?.(r.props) ?? 0;
      return price ? [{ key: r.id, name: r.name, type: spec!.title, price, per: "monthly", monthly: price, href: `/cloud/${r.kind}` as Route }] : [];
    }),
  ];
  const monthly = Math.round(lines.reduce((n, l) => n + l.monthly, 0));
  const soon = lines.filter((l) => l.due && l.monthly && Date.parse(l.due) - Date.now() < 30 * 864e5).length;

  return (
    <>
      <PageHeader eyebrow="Billing" title="Renewals" note="Every recurring charge in one place. The totals are estimates." />
      <Stats items={[
        { label: "Per month", value: <Taka value={monthly} />, icon: ICONS.card },
        { label: "Per year", value: <Taka value={monthly * 12} />, icon: ICONS.wallet },
        { label: "Due within 30 days", value: soon, icon: ICONS.clock },
        { label: "Recurring items", value: lines.length, icon: ICONS.history },
      ]} />
      <Card>
        <DataTable name="renewals" empty="Nothing recurring yet." columns={["Item", "Type", "Price", "Billed", "Next due", "Actions"]} rows={lines.map((l) => ({
          key: l.key, search: `${l.name} ${l.type} ${l.per}`, sort: [l.name, l.type, l.price, l.per, l.due ?? "", ""],
          cells: [<b key="n" className="break-all">{l.name}</b>, l.type, <Taka key="p" value={l.price} className="text-base" />, l.per, l.due ? date(l.due) : "—", <span key="a" className="flex flex-wrap items-start gap-2">{l.action ?? link(l.href)}</span>],
        }))} />
      </Card>
    </>
  );
}
