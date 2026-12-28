import { ColumnChart, Meter } from "@/components/ui/chart";
import { T } from "@/components/i18n";
import type { Route } from "next";
import Link from "next/link";
import { button, Card, cx, Empty, Status } from "@/components/ui";
import { Flag } from "@/components/ui/flag";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { date } from "@/lib/catalog";
import type { ActivityEntry, Service } from "@/lib/types";

export interface HealthItem { label: string; note: string; good: boolean; href: Route }

export function Hero({ greeting, today, balance, b2bBalance, due, online, total }: { greeting: string; today: string; balance: number; b2bBalance: number; due: number; online: number; total: number }) {
  const pill = "inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-bold transition-colors";
  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl bg-accent p-6 text-white sm:p-8">
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-white/85">{today}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl"><T>{greeting}</T></h1>
          <p className="mt-2 text-sm text-white/85">{online} <T>of</T> {total} <T>servers are online.</T></p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/deploy" className={cx(pill, "bg-white text-[#0050c0] hover:bg-white/90")}><Icon d={ICONS.plus} className="size-4" /> <T>Order server</T></Link>
            <Link href="/billing/add-funds" className={cx(pill, "bg-white/18 hover:bg-white/28")}><T>Add funds</T></Link>
            <Link href="/support/new" className={cx(pill, "bg-white/18 hover:bg-white/28")}><T>Get help</T></Link>
          </div>
        </div>
        <dl className="grid w-full grid-cols-3 gap-3 sm:w-auto">
          {[["Wallet", balance], ["B2B credit", b2bBalance], ["Due now", due]].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white/15 px-3 py-4 sm:min-w-36 sm:px-5">
              <dt className="text-xs text-white/85"><T>{label}</T></dt>
              <dd className="mt-2 text-lg sm:text-2xl"><Taka value={value as number} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function FleetPanel({ services }: { services: Service[] }) {
  return (
    <Card title="Your servers" actions={<Link href="/servers" className={button("ghost")}><T>View all</T></Link>}>
      {services.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {services.slice(0, 6).map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="block rounded-2xl bg-raise p-4 transition-colors hover:bg-accent/8">
                <span className="flex items-center gap-2.5"><Flag region={s.region} className="h-5 w-8" /><b className="min-w-0 flex-1 truncate text-sm">{s.hostname}</b><Status value={s.status} /></span>
                <span className="mt-1 block truncate font-mono text-xs text-mut">{s.ip} · {s.plan}</span>
                <span className="mt-3 grid grid-cols-3 gap-3">
                  {[["CPU", s.cpu.at(-1) ?? 0], ["RAM", s.ramUsed], ["Disk", s.diskUsed]].map(([label, value]) => (
                    <span key={label} className="text-[11px] text-mut"><span className="flex justify-between"><T>{label}</T><b className="text-fg">{value}%</b></span><Meter value={Number(value)} label={`${label}`} className="mt-1 h-1.5" /></span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <Empty><T>No servers yet.</T> <Link href="/deploy" className="font-bold text-accent"><T>Order your first one</T></Link>.</Empty>}
    </Card>
  );
}

export function HealthPanel({ health }: { health: HealthItem[] }) {
  const good = health.filter((h) => h.good).length;
  return (
    <Card title="Account health" note={`${good} of ${health.length} checks complete`}>
      <div className="mb-4"><Meter value={good} max={health.length} label="Account health" neutral /></div>
      <ul className="space-y-2">
        {health.map((h) => (
          <li key={h.label}>
            <Link href={h.href} className="flex items-center gap-3 rounded-xl bg-raise px-3.5 py-2.5 text-sm font-semibold hover:bg-accent/8">
              <span className={cx("grid size-6 place-items-center rounded-full", h.good ? "bg-ok/15 text-ok" : "bg-warn/15 text-warn")}><Icon d={h.good ? ICONS.check : "M12 7v6M12 16.5v.5"} className="size-3.5" /></span>
              <span className="mr-auto"><T>{h.label}</T></span>
              <span className="text-xs text-mut"><T>{h.note}</T></span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function SpendPanel({ months }: { months: { label: string; total: number }[] }) {
  return (
    <Card title="Spending" note="Paid invoices over the last 6 months" actions={<b><Taka value={months.reduce((n, m) => n + m.total, 0)} className="text-lg" /></b>}>
      <ColumnChart title="৳" height={200} data={months.map((m) => ({ label: m.label, value: m.total }))} />
    </Card>
  );
}

export function RenewalsPanel({ soon }: { soon: Service[] }) {
  return (
    <Card title="Upcoming renewals" note="Next 30 days">
      {soon.length ? (
        <ul className="space-y-2">
          {soon.map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="flex items-center gap-3 rounded-xl bg-raise px-3.5 py-2.5 hover:bg-accent/8">
                <span className="min-w-0 flex-1"><b className="block truncate text-sm">{s.hostname}</b><span className="text-xs text-mut">{date(s.nextDue)}</span></span>
                <Taka value={s.price} className="text-sm" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <Empty><T>Nothing due soon.</T></Empty>}
    </Card>
  );
}

export function ActivityPanel({ entries }: { entries: ActivityEntry[] }) {
  return (
    <Card title="Latest activity" actions={<Link href="/activity" className={button("ghost")}><T>Full log</T></Link>}>
      <ol className="space-y-4 border-l-2 border-line pl-4">
        {entries.map((e) => <li key={e.id} className="text-sm"><b className="block">{e.action}</b><span className="break-words text-xs text-mut">{e.detail} · {date(e.at)}</span></li>)}
      </ol>
    </Card>
  );
}
