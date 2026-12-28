import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { NAV } from "@/components/layout/nav";
import { Icon } from "@/components/ui/icon";
import { ActivityPanel, FleetPanel, HealthPanel, Hero, RenewalsPanel, SpendPanel, type HealthItem } from "@/features/dashboard/panels";
import { Tabs } from "@/components/ui/tabs";
import { Inventory } from "@/features/dashboard/inventory";
import { Hub } from "@/features/dashboard/hub";
import { countsFor } from "@/lib/counts";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
  const { user, data } = await loadAccount();
  const soon = data.services.filter((s) => new Date(s.nextDue).getTime() - Date.now() < 30 * 86_400_000).sort((a, b) => a.nextDue.localeCompare(b.nextDue));
  // Paid invoices per month, last six months.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    return { label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), total: data.invoices.filter((x) => x.status === "paid" && x.date.startsWith(key)).reduce((n, x) => n + x.amount, 0) };
  });
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const uncovered = data.services.filter((s) => !s.snapshots.length).length;
  const health: HealthItem[] = [
    { label: "Account verification", note: data.verification.email && data.verification.mobile ? "Done" : "Verify", good: data.verification.email && data.verification.mobile, href: "/verification" },
    { label: "Two-factor sign-in", note: data.twoFactor.enabled ? "On" : "Set up", good: data.twoFactor.enabled, href: "/security/2fa" },
    { label: "Server backups", note: uncovered ? `${uncovered} missing` : "Covered", good: !uncovered, href: "/backups" },
    { label: "Firewalls", note: data.services.every((s) => s.firewallId) ? "Applied" : "Review", good: data.services.every((s) => s.firewallId), href: "/firewalls" },
    { label: "SSH key", note: data.sshKeys.length ? "Added" : "Add one", good: data.sshKeys.length > 0, href: "/security/ssh-keys" },
  ];

  return (
    <>
      <Hero greeting={`${hello}, ${user.name.split(" ")[0]}`} balance={data.balance} b2bBalance={data.b2bBalance}
        due={data.invoices.filter((i) => i.status === "unpaid").reduce((n, i) => n + i.amount, 0)}
        online={data.services.filter((s) => s.status === "running").length} total={data.services.length}
        today={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })} />
      <nav aria-label="Pinned pages" className="mb-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold text-mut"><T>Pinned</T></span>
        {NAV.filter((n) => data.pins.includes(n.href)).map((n) => (
          <Link key={n.href} href={n.href} className="glass spot flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold"><Icon d={n.icon} className="size-4 text-accent" /><T>{n.label}</T></Link>
        ))}
        <Link href="/all" className="px-2 text-sm font-bold text-accent hover:underline"><T>Edit pins ☆</T></Link>
      </nav>
      <Tabs tabs={[
        { label: "Overview", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <div className="space-y-5 xl:col-span-8"><FleetPanel services={data.services} /><SpendPanel months={months} /></div>
            <div className="space-y-5 xl:col-span-4"><HealthPanel health={health} /><RenewalsPanel soon={soon} /><ActivityPanel entries={data.activity.slice(0, 5)} /></div>
          </div>
        ) },
        { label: "All services", content: <Hub counts={countsFor(data)} pins={data.pins} /> },
        { label: "Inventory", content: <Inventory data={data} /> },
      ]} />
    </>
  );
}
