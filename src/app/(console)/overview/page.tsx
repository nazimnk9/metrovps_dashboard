import type { Metadata, Route } from "next";
import Link from "next/link";
import { button } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { AccountPanel, AttentionPanel, FleetPanel, RenewalsPanel, SpendPanel, StatGrid, type ActionItem, type Stat } from "@/features/dashboard/panels";
import { date } from "@/lib/catalog";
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
  const online = data.services.filter((s) => s.status === "running").length;

  // Paid invoices per month, last six months.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    return { label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), total: data.invoices.filter((x) => x.status === "paid" && x.date.startsWith(key)).reduce((n, x) => n + x.amount, 0) };
  });
  const totalSpend = months.reduce((n, m) => n + m.total, 0);

  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats: Stat[] = [
    { label: "My Services", icon: ICONS.server, value: data.services.length, href: "/servers", note: online === data.services.length ? "All active" : <><span className="text-warn">{online} of {data.services.length}</span> running</> },
    { label: "Unpaid Invoices", icon: ICONS.file, value: unpaid.length, href: "/billing", note: unpaid.length ? <><Taka value={unpaid.reduce((n, i) => n + i.amount, 0)} className="text-xs text-bad" /> due</> : "Nothing to pay" },
    { label: "Domains", icon: ICONS.globe, value: data.domains.length, href: "/domains", note: data.domains.length ? "View domains" : "None yet" },
    { label: "Open Tickets", icon: ICONS.chat, value: open.length, href: "/support", note: replies.length ? `${replies.length} new reply` : "No new replies" },
  ];

  const actions: ActionItem[] = [
    ...unpaid.map((i): ActionItem => ({ text: <>Invoice {i.id}: <Taka value={i.amount} className="mx-1 text-sm text-bad" /> due {date(i.due)}</>, cta: "Pay", href: "/billing", icon: ICONS.card, tone: "text-bad" })),
    ...replies.map((t): ActionItem => ({ text: `Support replied to “${t.subject}”`, cta: "Read", href: "/support", icon: ICONS.chat, tone: "text-accent" })),
    ...data.services.filter((s) => s.status === "stopped").map((s): ActionItem => ({ text: `${s.hostname} is stopped`, cta: "Open", href: `/servers/${s.id}` as Route, icon: ICONS.bolt, tone: "text-warn" })),
  ];

  const uncovered = data.services.filter((s) => s.snapshots.length === 0).length;
  const health = [
    { label: "Email address", note: "Verified", good: true, href: "/settings" as const },
    { label: "Two-factor authentication", note: data.twoFactor.enabled ? "Enabled" : "Set up", good: data.twoFactor.enabled, href: "/security/2fa" as const },
    { label: "Server backups", note: uncovered ? `${uncovered} without a snapshot` : "All covered", good: uncovered === 0, href: "/servers" as const },
    { label: "Verification documents", note: "Submitted", good: true, href: "/domains" as const },
  ];

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-mut">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}
            <span aria-hidden className="mx-2 text-mut/50">·</span>
            {online} of {data.services.length} services online
          </p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight sm:text-[1.75rem]">{hello}, {user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/billing/add-funds" className={button("ghost")}><Icon d={ICONS.card} className="size-4 text-mut" /> Add Funds</Link>
          <Link href="/deploy" className={button()}><Icon d={ICONS.plus} className="size-4" /> Order Service</Link>
        </div>
      </header>

      <AttentionPanel actions={actions} />

      <StatGrid stats={stats} />

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8"><FleetPanel services={data.services} /></div>
        <div className="xl:col-span-4"><AccountPanel balance={data.balance} b2bBalance={data.b2bBalance} health={health} /></div>
        <div className="xl:col-span-8"><SpendPanel months={months} total={totalSpend} /></div>
        <div className="xl:col-span-4"><RenewalsPanel soon={soon} /></div>
      </div>
    </>
  );
}
