import type { Metadata } from "next";
import Link from "next/link";
import { button, cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { ActionPanel, FleetPanel, HealthPanel, RenewalsPanel, SpendPanel, StatGrid, type ActionItem, type Stat } from "@/features/dashboard/panels";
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
    { label: "My Services", icon: ICONS.server, tone: "bg-accent/12 text-accent", value: data.services.length, note: online === data.services.length ? "All active" : `${online} of ${data.services.length} running`, pill: online === data.services.length ? "bg-ok/12 text-ok" : "bg-warn/12 text-warn", href: "/servers" },
    { label: "Unpaid Invoices", icon: ICONS.file, tone: "bg-warn/15 text-warn", value: unpaid.length, note: unpaid.length ? <><Taka value={unpaid.reduce((n, i) => n + i.amount, 0)} className="text-xs" /> due</> : "Nothing to pay", pill: unpaid.length ? "bg-warn/12 text-warn" : "bg-ok/12 text-ok", href: "/billing" },
    { label: "Domains", icon: ICONS.globe, tone: "bg-sky/15 text-accent", value: data.domains.length, note: data.domains.length ? "View domains" : "None yet", pill: "bg-accent/10 text-accent", href: "/domains" },
    { label: "Open Tickets", icon: ICONS.chat, tone: "bg-ok/15 text-ok", value: open.length, note: replies.length ? `${replies.length} new reply` : "No new replies", pill: replies.length ? "bg-warn/12 text-warn" : "bg-ok/12 text-ok", href: "/support" },
  ];

  const actions: ActionItem[] = [
    ...unpaid.map((i): ActionItem => ({ text: <>Invoice {i.id}: <Taka value={i.amount} className="mx-1 text-base text-bad" /> due {date(i.due)}</>, cta: "Pay", href: "/billing", icon: ICONS.card, tone: "bg-bad/12 text-bad" })),
    ...replies.map((t): ActionItem => ({ text: `Support replied to "${t.subject}"`, cta: "Read", href: "/support", icon: ICONS.chat, tone: "bg-accent/12 text-accent" })),
    ...data.services.filter((s) => s.status === "stopped").map((s): ActionItem => ({ text: `${s.hostname} is stopped`, cta: "Open", href: "/servers", icon: ICONS.bolt, tone: "bg-warn/12 text-warn" })),
  ];

  const health = [
    { label: "Email Verified", note: "Verified", good: true, href: "/settings" as const },
    { label: "2FA Protection", note: data.twoFactor.enabled ? "Enabled" : "Recommended", good: data.twoFactor.enabled, href: "/security/2fa" as const },
    { label: "Documents", note: "Submitted", good: true, href: "/domains" as const },
  ];

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-mut">
            <span className="relative flex size-1.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-ok" />
            </span>
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}
            <span aria-hidden className="text-mut/40">·</span>
            {online}/{data.services.length} servers online
          </p>
          <h1 className="mt-2 animate-rise text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            {hello}, {user.name.split(" ")[0]}.<br />Your cloud is <span className="text-gradient">flying.</span>
          </h1>
        </div>
        <div className="relative w-full max-w-xs overflow-hidden rounded-[1.6rem] brand-hero p-5 text-white shadow-[0_24px_48px_-24px_#0061ff] xl:w-72">
          <span aria-hidden className="absolute inset-0 hero-grid opacity-60" />
          <span aria-hidden className="absolute -right-8 -top-10 size-32 rounded-full border-[18px] border-white/10" />
          <div className="relative">
            <p className="flex items-center justify-between text-xs font-bold text-white/80"><span>Account balance</span><Icon d={ICONS.wallet} className="size-4" /></p>
            <Taka value={data.balance} className="mt-1.5 text-3xl" />
            <p className="mt-2 flex items-center gap-1 text-xs font-medium text-white/70">B2B credit <Taka value={data.b2bBalance} className="ml-1 text-white" /></p>
          </div>
        </div>
      </header>

      <div className="stagger mb-5 flex flex-wrap gap-2">
        <Link href="/deploy" className={cx(button(), "h-11")}><Icon d={ICONS.plus} className="size-4" /> Order Service</Link>
        <Link href="/domains/register" className={cx(button("ghost"), "h-11")}><Icon d={ICONS.globe} className="size-4 text-accent" /> Register Domain</Link>
        <Link href="/billing/add-funds" className={cx(button("ghost"), "h-11")}><Icon d={ICONS.card} className="size-4 text-accent" /> Add Funds</Link>
        <Link href="/support/new" className={cx(button("ghost"), "h-11")}><Icon d={ICONS.chat} className="size-4 text-accent" /> Support</Link>
      </div>

      <StatGrid stats={stats} />

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7"><FleetPanel services={data.services} /></div>
        <div className="space-y-4 xl:col-span-5">
          <ActionPanel actions={actions} />
          <HealthPanel health={health} />
        </div>
        <div className="xl:col-span-7"><SpendPanel months={months} total={totalSpend} /></div>
        <div className="xl:col-span-5"><RenewalsPanel soon={soon} /></div>
      </div>
    </>
  );
}
