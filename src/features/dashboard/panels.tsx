import type { Route } from "next";
import Link from "next/link";
import { button, Card, cx, Status } from "@/components/ui";
import { CountUp } from "@/components/ui/count-up";
import { Flag } from "@/components/ui/flag";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { date, money } from "@/lib/catalog";
import type { Service } from "@/lib/types";

export interface Stat {
  label: string; icon: string; value: number; note: React.ReactNode; href: Route;
}

function PanelHead({ title, note, action }: { title: string; note?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {note && <p className="mt-0.5 text-xs text-mut">{note}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {stats.map((s) => (
        <Link key={s.label} href={s.href} className="glass spot group rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-mut">{s.label}</p>
            <Icon d={s.icon} className="size-4 text-mut transition-colors group-hover:text-fg" />
          </div>
          <p className="mt-2 text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums"><CountUp value={s.value} /></p>
          <div className="mt-2.5 text-xs text-mut">{s.note}</div>
        </Link>
      ))}
    </div>
  );
}

/** Tiny CPU history rendered as SVG bars (attributes, not inline styles, so the CSP stays strict). */
export function MiniBars({ values }: { values: number[] }) {
  const width = values.length * 10 - 2;
  return (
    <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" className="h-8 w-full" role="img" aria-label={`CPU load history, latest ${values.at(-1)}%`}>
      {values.map((v, i) => {
        const h = Math.max(3, (v / 100) * 40);
        return <rect key={i} x={i * 10} y={40 - h} width="8" height={h} rx="1.5" className="fill-accent opacity-70" />;
      })}
    </svg>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="w-20">
      <p className="mb-1.5 flex items-baseline justify-between text-[11px] text-mut"><span>{label}</span><span className="font-mono font-medium text-fg">{value}%</span></p>
      <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-1 w-full overflow-hidden rounded-full bg-raise" aria-hidden>
        <rect width={value} height="4" className="fill-accent" />
      </svg>
    </div>
  );
}

export function FleetPanel({ services }: { services: Service[] }) {
  const shown = services.slice(0, 4);
  return (
    <Card>
      <PanelHead title="Fleet health" note={`Live load across ${services.length || "your"} service${services.length === 1 ? "" : "s"}`}
        action={<Link href="/servers" className={cx(button("ghost"), "h-8 text-xs")}>All services</Link>} />
      {shown.length ? (
        <ul className="divide-y divide-line">
          {shown.map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="group flex items-center gap-4 py-3 transition-colors first:-mt-1 first:pt-1">
                <Flag region={s.region} className="hidden h-5 w-8 shrink-0 sm:block" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-medium transition-colors group-hover:text-accent">{s.hostname}</span>
                    <Status value={s.status} />
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs text-mut">{s.ip} · {s.plan}</p>
                </div>
                <div className="hidden items-center gap-4 lg:flex">
                  <Meter label="CPU" value={s.cpu.at(-1) ?? 0} />
                  <Meter label="RAM" value={s.ramUsed} />
                  <Meter label="Disk" value={s.diskUsed} />
                </div>
                <p className="font-mono text-sm font-medium tabular-nums lg:hidden">{s.cpu.at(-1)}%</p>
                <Icon d={ICONS.chevron} className="hidden size-4 shrink-0 text-mut sm:block" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line p-8 text-center">
          <span className="grid size-10 place-items-center rounded-lg bg-raise text-mut"><Icon d={ICONS.server} className="size-[18px]" /></span>
          <p className="text-sm text-mut">No servers yet. Deploy your first VPS in under a minute.</p>
          <Link href="/deploy" className={button()}>Order a server</Link>
        </div>
      )}
      {services.length > shown.length && (
        <p className="mt-3 border-t border-line pt-3 text-sm"><Link href="/servers" className="font-medium text-accent hover:underline">+{services.length - shown.length} more services</Link></p>
      )}
    </Card>
  );
}

export interface HealthItem { label: string; note: string; good: boolean; href: Route }

export function AccountPanel({ balance, b2bBalance, health }: { balance: number; b2bBalance: number; health: HealthItem[] }) {
  const good = health.filter((h) => h.good).length;
  return (
    <Card className="flex flex-col">
      <PanelHead title="Account" note={`${good} of ${health.length} checks complete`}
        action={<Link href="/billing/add-funds" className="text-[13px] font-medium text-accent hover:underline">Add funds</Link>} />
      <dl className="grid grid-cols-2 gap-4 border-b border-line pb-4">
        <div>
          <dt className="text-xs text-mut">Wallet balance</dt>
          <dd className="mt-1 text-xl font-semibold tracking-tight"><Taka value={balance} /></dd>
        </div>
        <div>
          <dt className="text-xs text-mut">B2B credit</dt>
          <dd className="mt-1 text-xl font-semibold tracking-tight"><Taka value={b2bBalance} /></dd>
        </div>
      </dl>
      <ul className="divide-y divide-line">
        {health.map((h) => (
          <li key={h.label} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-3 last:pb-0">
            <span className="flex items-center gap-2.5">
              <Icon d={h.good ? ICONS.check : "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5"} className={cx("size-4", h.good ? "text-ok" : "text-warn")} />
              {h.label}
            </span>
            {h.good
              ? <span className="text-xs text-mut">{h.note}</span>
              : <Link href={h.href} className="text-xs font-medium text-accent hover:underline">{h.note}</Link>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function SpendPanel({ months, total }: { months: { label: string; total: number }[]; total: number }) {
  const peak = Math.max(...months.map((m) => m.total), 1);
  return (
    <Card>
      <PanelHead title="Monthly spending" note="Paid invoices over the last 6 months"
        action={
          <div className="text-right">
            <p className="text-xs text-mut">6-month total</p>
            <p className="mt-0.5 font-semibold tabular-nums"><Taka value={total} /></p>
          </div>
        } />
      <div className="mt-5 grid grid-cols-6 gap-3 sm:gap-5">
        {months.map((m) => {
          const h = Math.max(4, (m.total / peak) * 100);
          return (
            <div key={m.label} className="text-center" title={`${m.label}: ${money(m.total)}`}>
              <p className="mb-2 font-mono text-[11px] tabular-nums text-mut">{m.total ? m.total.toLocaleString("en-US") : "—"}</p>
              <div className="mx-auto h-32 w-full max-w-9">
                <svg viewBox="0 0 24 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                  <rect x="4" y="0" width="16" height="100" rx="2" className="fill-raise" />
                  <rect x="4" y={100 - h} width="16" height={h} rx="2" className="fill-accent" />
                </svg>
              </div>
              <p className="mt-2 text-xs text-mut">{m.label}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export interface ActionItem { text: React.ReactNode; cta: string; href: Route; icon: string; tone?: string }

/** Slim band above the dashboard that only appears when something needs a decision. */
export function AttentionPanel({ actions }: { actions: ActionItem[] }) {
  if (!actions.length) return null;
  return (
    <Card className="mb-4 p-0!">
      <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3">
        <h2 className="text-[15px] font-semibold">Needs attention</h2>
        <span className="text-xs text-mut">{actions.length} open</span>
      </div>
      <ul className="divide-y divide-line">
        {actions.map((a, i) => (
          <li key={i}>
            <Link href={a.href} className="group flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-raise">
              <Icon d={a.icon} className={cx("size-4 shrink-0", a.tone ?? "text-mut")} />
              <span className="min-w-0 flex-1">{a.text}</span>
              <span className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-accent">{a.cta}<Icon d={ICONS.chevron} className="size-4" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RenewalsPanel({ soon }: { soon: Service[] }) {
  return (
    <Card>
      <PanelHead title="Upcoming renewals" note="Next 30 days" />
      <ul className="divide-y divide-line">
        {soon.map((s) => {
          const days = Math.max(0, Math.ceil((new Date(s.nextDue).getTime() - Date.now()) / 86_400_000));
          return (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="group flex items-center gap-3 py-3">
                <span className={cx("w-12 shrink-0 text-center font-mono text-sm font-medium tabular-nums", days <= 7 ? "text-warn" : "text-mut")}>{days}d</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium transition-colors group-hover:text-accent">{s.hostname}</span>
                  <span className="block truncate text-xs text-mut">Due {date(s.nextDue)} · {s.plan}</span>
                </span>
                <Taka value={s.price} className="text-sm" />
              </Link>
            </li>
          );
        })}
        {!soon.length && <li className="py-3 text-sm text-mut">Nothing due in the next 30 days.</li>}
      </ul>
      <p className="mt-2 flex items-center justify-between border-t border-line pt-3 text-sm font-medium">
        Total due <Taka value={soon.reduce((n, s) => n + s.price, 0)} className="text-base" />
      </p>
    </Card>
  );
}
