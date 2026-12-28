import type { Route } from "next";
import Link from "next/link";
import { button, Card, cx, Status } from "@/components/ui";
import { IconTile } from "@/components/ui/card-parts";
import { CountUp } from "@/components/ui/count-up";
import { Flag } from "@/components/ui/flag";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { date, money } from "@/lib/catalog";
import type { Service } from "@/lib/types";

export interface Stat {
  label: string; icon: string; tone: string; pill: string;
  value: number; note: React.ReactNode; href: Route;
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map((s) => (
        <Link key={s.label} href={s.href} className="glass spot group relative overflow-hidden rounded-[1.5rem] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-mut">{s.label}</p>
              <p className="mt-2 text-4xl font-extrabold leading-none tracking-tight"><CountUp value={s.value} /></p>
            </div>
            <IconTile d={s.icon} className={cx("transition-transform duration-300 group-hover:scale-110", s.tone)} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold", s.pill)}>{s.note}</span>
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-mut transition duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
              <Icon d={ICONS.arrowUpRight} className="size-4" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Tiny CPU history rendered as SVG bars (attributes, not inline styles, so the CSP stays strict). */
export function MiniBars({ values }: { values: number[] }) {
  const width = values.length * 10 - 2;
  return (
    <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" className="h-9 w-full" role="img" aria-label={`CPU load history, latest ${values.at(-1)}%`}>
      {values.map((v, i) => {
        const h = Math.max(3, (v / 100) * 40);
        return <rect key={i} x={i * 10} y={40 - h} width="8" height={h} rx="2" className="origin-bottom [transform-box:fill-box] animate-grow-y fill-accent opacity-80 transition-opacity group-hover:opacity-100" />;
      })}
    </svg>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="w-20">
      <p className="mb-1 flex justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-mut"><span>{label}</span><span className="text-fg">{value}%</span></p>
      <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-1.5 w-full overflow-hidden rounded-full bg-raise" aria-hidden>
        <rect width={value} height="4" rx="2" className="origin-left animate-grow fill-accent" />
      </svg>
    </div>
  );
}

export function FleetPanel({ services }: { services: Service[] }) {
  const shown = services.slice(0, 3);
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Fleet health</h2>
          <p className="mt-0.5 text-xs text-mut">Live load from {services.length ? "your" : "each"} server{services.length === 1 ? "" : "s"}</p>
        </div>
        <Link href="/servers" className={cx(button("ghost"), "h-9")}>All services</Link>
      </div>
      {shown.length ? (
        <ul className="stagger space-y-3">
          {shown.map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="group block rounded-2xl border border-line/70 bg-panel/50 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-panel">
                <div className="flex flex-wrap items-center gap-3">
                  <Flag region={s.region} className="h-6 w-10 max-sm:hidden" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2"><span className="truncate font-bold group-hover:text-accent">{s.hostname}</span><Status value={s.status} /></p>
                    <p className="mt-0.5 truncate font-mono text-xs text-mut">{s.ip} · {s.plan} · {s.os}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-extrabold leading-none text-accent">{s.cpu.at(-1)}%</p>
                    <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-mut">CPU load</p>
                  </div>
                </div>
                <div className="mt-3 flex items-end gap-5">
                  <div className="min-w-0 flex-1"><MiniBars values={s.cpu} /></div>
                  <div className="flex gap-4 max-sm:hidden"><Meter label="RAM" value={s.ramUsed} /><Meter label="Disk" value={s.diskUsed} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line p-8 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent"><Icon d={ICONS.server} /></span>
          <p className="text-sm text-mut">No servers yet. Deploy your first VPS in under a minute.</p>
          <Link href="/deploy" className={button()}>Order a server</Link>
        </div>
      )}
      {services.length > shown.length && (
        <p className="mt-4 text-center text-sm"><Link href="/servers" className="font-bold text-accent hover:underline">+{services.length - shown.length} more services</Link></p>
      )}
    </Card>
  );
}

export function SpendPanel({ months, total }: { months: { label: string; total: number }[]; total: number }) {
  const peak = Math.max(...months.map((m) => m.total), 1);
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Monthly spending</h2>
          <p className="mt-0.5 text-xs text-mut">Paid invoices over the last 6 months</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-mut">6-month total</p>
          <p className="mt-0.5 text-xl font-extrabold text-accent"><Taka value={total} /></p>
        </div>
      </div>
      <div className="stagger mt-6 grid grid-cols-6 gap-2 sm:gap-4">
        {months.map((m) => {
          const h = Math.max(4, (m.total / peak) * 100);
          return (
            <div key={m.label} className="group text-center" title={`${m.label}: ${money(m.total)}`}>
              <p className="mb-2 font-mono text-[11px] font-bold tabular-nums text-mut transition group-hover:text-fg">{m.total ? m.total.toLocaleString("en-US") : "—"}</p>
              <div className="relative mx-auto h-36 w-full max-w-12">
                <svg viewBox="0 0 24 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                  <rect x="4" y="0" width="16" height="100" rx="4" className="fill-raise" />
                  <rect x="4" y={100 - h} width="16" height={h} rx="4" className="origin-bottom [transform-box:fill-box] animate-grow-y fill-accent transition-opacity duration-200 group-hover:opacity-80" />
                </svg>
              </div>
              <p className="mt-2 text-xs font-semibold text-mut">{m.label}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export interface ActionItem { text: React.ReactNode; cta: string; href: Route; icon: string; tone: string }

export function ActionPanel({ actions }: { actions: ActionItem[] }) {
  const open = actions.length;
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Action needed</h2>
        <span className={cx("rounded-full px-2.5 py-1 text-xs font-bold", open ? "bg-warn/12 text-warn" : "bg-ok/12 text-ok")}>{open ? `${open} open` : "All clear"}</span>
      </div>
      {open ? (
        <ul className="stagger space-y-2">
          {actions.map((a, i) => (
            <li key={i}>
              <Link href={a.href} className="group flex items-center justify-between gap-3 rounded-2xl border border-line/70 bg-panel/60 p-3 text-sm font-semibold transition duration-200 hover:border-accent/40 hover:bg-panel">
                <span className="flex min-w-0 items-center gap-3">
                  <span className={cx("grid size-8 shrink-0 place-items-center rounded-xl", a.tone)}><Icon d={a.icon} className="size-4" /></span>
                  <span className="min-w-0">{a.text}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 font-bold text-accent">{a.cta}<Icon d={ICONS.chevron} className="size-4 transition group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-3 rounded-2xl bg-ok/10 p-3.5 text-sm text-mut">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ok/15 text-ok"><Icon d={ICONS.check} className="size-4" /></span>
          You are all caught up. No unpaid invoices, suspended services or replies waiting for you.
        </p>
      )}
    </Card>
  );
}

export function RenewalsPanel({ soon }: { soon: Service[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Upcoming renewals</h2>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-mut">Next 30 days</span>
      </div>
      <ul className="space-y-2.5">
        {soon.map((s) => {
          const days = Math.max(0, Math.ceil((new Date(s.nextDue).getTime() - Date.now()) / 86_400_000));
          return (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="group flex items-center gap-3 rounded-2xl border border-line/70 bg-panel/50 p-3 transition duration-200 hover:border-accent/40 hover:bg-panel">
                <span className={cx("grid w-11 shrink-0 place-items-center rounded-xl py-1.5 font-mono leading-tight", days <= 7 ? "bg-warn/12 text-warn" : "bg-accent/10 text-accent")}>
                  <span className="text-base font-bold">{days}</span><span className="text-[9px] font-semibold uppercase tracking-wider">days</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold transition group-hover:text-accent">{s.hostname}</span>
                  <span className="block truncate text-xs text-mut">Due {date(s.nextDue)} · {s.plan}</span>
                </span>
                <Taka value={s.price} className="text-base" />
              </Link>
            </li>
          );
        })}
        {!soon.length && <li className="text-sm text-mut">Nothing due in the next 30 days.</li>}
      </ul>
      <p className="mt-4 flex items-center justify-between rounded-2xl bg-accent/10 px-4 py-3 font-bold text-accent">Total due <Taka value={soon.reduce((n, s) => n + s.price, 0)} className="text-lg" /></p>
    </Card>
  );
}

export function HealthPanel({ health }: { health: { label: string; note: string; good: boolean; href: Route }[] }) {
  const good = health.filter((h) => h.good).length;
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Account health</h2>
        <span className={cx("rounded-full px-2.5 py-1 text-xs font-bold", good === health.length ? "bg-ok/12 text-ok" : "bg-warn/12 text-warn")}>{good}/{health.length} healthy</span>
      </div>
      <ul className="space-y-2">
        {health.map((h) => (
          <li key={h.label} className="flex items-center gap-3 rounded-2xl border border-line/70 bg-panel/50 p-2.5 text-sm">
            <span className={cx("grid size-9 shrink-0 place-items-center rounded-full", h.good ? "bg-ok/12 text-ok" : "bg-warn/12 text-warn")}>
              <Icon d={h.good ? ICONS.check : "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5"} className="size-4" />
            </span>
            <span className="mr-auto">
              <span className="block font-bold">{h.label}</span>
              <span className="text-xs text-mut">{h.note}</span>
            </span>
            {!h.good && <Link href={h.href} className="rounded-full bg-warn/12 px-3 py-1 text-xs font-bold text-warn transition hover:bg-warn/20">Set up</Link>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
