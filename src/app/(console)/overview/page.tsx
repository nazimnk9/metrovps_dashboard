import { IconTile } from "@/components/ui/card-parts";
import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, cx } from "@/components/ui";
import { CountUp } from "@/components/ui/count-up";
import { date, money } from "@/lib/catalog";

import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Dashboard" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { user, data } = await account();
  const unpaid = data.invoices.filter((i) => i.status === "unpaid");
  const open = data.tickets.filter((t) => t.status !== "closed");
  const replies = data.tickets.filter((t) => t.status === "answered");
  const soon = data.services.filter((s) => new Date(s.nextDue).getTime() - Date.now() < 30 * 86_400_000).sort((a, b) => a.nextDue.localeCompare(b.nextDue));

  // Paid invoices per month, last six months.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    return { label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), total: data.invoices.filter((x) => x.status === "paid" && x.date.startsWith(key)).reduce((n, x) => n + x.amount, 0) };
  });
  const peak = Math.max(...months.map((m) => m.total), 1);

  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = [
    { label: "My Services", icon: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01", tone: "bg-accent/12 text-accent", value: data.services.length, note: data.services.every((s) => s.status === "running") ? "All active" : "Some are stopped", href: "/servers" as const },
    { label: "Unpaid Invoices", icon: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7", tone: "bg-warn/15 text-warn", value: unpaid.length, note: unpaid.length ? <><Taka value={unpaid.reduce((n, i) => n + i.amount, 0)} className="text-sm" /> due</> : "Nothing to pay", href: "/billing" as const },
    { label: "Domains", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", tone: "bg-sky/20 text-accent", value: data.domains.length, note: data.domains.length ? "View domains" : "None yet", href: "/domains" as const },
    { label: "Open Tickets", icon: "M4 5h16v11H9l-5 4z", tone: "bg-ok/15 text-ok", value: open.length, note: replies.length ? `${replies.length} new reply` : "No new replies", href: "/support" as const },
  ];
  const actions = [
    ...unpaid.map((i) => ({ text: <>Invoice {i.id}: <Taka value={i.amount} className="mx-1 text-base text-bad" /> due {date(i.due)}</>, cta: "Pay", href: "/billing" as const })),
    ...replies.map((t) => ({ text: `Support replied to "${t.subject}"`, cta: "Read", href: "/support" as const })),
    ...data.services.filter((s) => s.status === "stopped").map((s) => ({ text: `${s.hostname} is stopped`, cta: "Open", href: "/servers" as const })),
  ];
  const health = [
    { label: "Email Verified", note: "Verified", good: true },
    { label: "2FA Protection", note: data.twoFactor.enabled ? "Enabled" : "Recommended", good: data.twoFactor.enabled },
    { label: "Documents", note: "Submitted", good: true },
  ];

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-mut">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}</p>
          <h1 className="mt-1 animate-rise text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            {hello}, {user.name.split(" ")[0]}.<br />Your cloud is <span className="animate-shine bg-linear-to-r from-brand via-brand-sky to-brand bg-[length:200%] bg-clip-text text-transparent">flying.</span>
          </h1>
        </div>
        <div data-tilt className="rounded-3xl border border-white/40 bg-linear-to-br from-brand to-brand-sky px-7 py-4 text-white shadow-[0_24px_40px_-22px_#0061ff] transition-transform duration-200">
          <p className="text-xs font-bold text-white/85">Account Balance</p>
          <Taka value={data.balance} className="mt-1 text-3xl" />
        </div>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/deploy" className={button()}>+ Order Service</Link>
        <Link href="/domains/register" className={button("ghost")}>Register Domain</Link>
        <Link href="/support/new" className={button("ghost")}>Support</Link>
        <Link href="/billing/add-funds" className={button("ghost")}>Add Funds</Link>
      </div>

      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} data-tilt className="glass rounded-3xl p-4 transition-transform duration-200 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold">{s.label}</p>
              <IconTile d={s.icon} className={`${s.tone} max-sm:hidden`} />
            </div>
            <p className="my-1 text-4xl font-extrabold"><CountUp value={s.value} /></p>
            <p className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${s.tone}`}>{s.note}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Action Needed</h2>
            {actions.length ? (
              <ul className="stagger space-y-2">
                {actions.map((a, i) => (
                  <li key={i}><Link href={a.href} className="flex items-center justify-between gap-3 rounded-2xl bg-panel/70 p-3 text-sm font-semibold transition hover:translate-x-2 hover:bg-panel"><span>{a.text}</span><span className="text-accent">{a.cta} →</span></Link></li>
                ))}
              </ul>
            ) : <p className="text-sm text-mut">You are all caught up. No unpaid invoices, suspended services or replies waiting for you.</p>}
          </Card>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-lg font-bold">Monthly Spending</h2><p className="text-xs text-mut">Paid invoices, last 6 months</p></div>
              <Link href="/billing" className={button("ghost")}>View Invoices</Link>
            </div>
            <div className="mt-5 grid grid-cols-6 gap-2">
              {months.map((m) => (
                <div key={m.label} className="group text-center">
                  <p className="text-xs font-bold tabular-nums">{m.total.toLocaleString("en-US")}</p>
                  <svg viewBox="0 0 24 100" preserveAspectRatio="none" className="mx-auto my-1 h-36 w-full max-w-10" role="img" aria-label={`${m.label}: ${money(m.total)}`}>
                    <rect y={100 - Math.max((m.total / peak) * 100, 1)} width="24" height={Math.max((m.total / peak) * 100, 1)} rx="3" className="origin-bottom animate-pop fill-accent transition-opacity group-hover:opacity-70" />
                  </svg>
                  <p className="text-xs text-mut">{m.label}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2"><h2 className="text-lg font-bold">Upcoming Renewals</h2><span className="text-xs text-mut">Next 30 days</span></div>
            <ul className="space-y-3 border-l-2 border-brand-sky/40 pl-4">
              {soon.map((s) => (
                <li key={s.id} className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0"><Link href={`/servers/${s.id}`} className="block truncate font-bold hover:text-accent">{s.hostname}</Link><span className="text-xs text-mut">Due {date(s.nextDue)}</span></span>
                  <span className="text-right"><Taka value={s.price} className="text-base" /><span className="block text-xs text-accent">in {Math.max(0, Math.ceil((new Date(s.nextDue).getTime() - Date.now()) / 86_400_000))} days</span></span>
                </li>
              ))}
              {!soon.length && <li className="text-sm text-mut">Nothing due soon.</li>}
            </ul>
            <p className="mt-4 flex items-center justify-between rounded-2xl bg-accent/10 px-4 py-3 font-bold text-accent">Total <Taka value={soon.reduce((n, s) => n + s.price, 0)} className="text-lg" /></p>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">Account Health</h2>
            <ul className="space-y-3">
              {health.map((h) => (
                <li key={h.label} className="flex items-center gap-3 text-sm">
                  <span className={cx("grid size-9 place-items-center rounded-full font-bold", h.good ? "bg-ok/15 text-ok" : "bg-warn/15 text-warn")}>{h.good ? "✓" : "!"}</span>
                  <span className="mr-auto"><span className="block font-bold">{h.label}</span><span className="text-xs text-mut">{h.note}</span></span>
                  {!h.good && <Link href="/security/2fa" className="rounded-full bg-warn/15 px-3 py-1 text-xs font-bold text-warn">Setup</Link>}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
