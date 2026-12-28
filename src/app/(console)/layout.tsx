import { Toaster } from "@/components/ui/toaster";
import type { Route } from "next";
import { icon } from "@/components/layout/nav";
import { cookies } from "next/headers";
import { Shell, type SidebarPref } from "@/components/layout/shell";
import { LangButton, ThemeButton } from "@/components/layout/theme-button";
import { ChatWidget } from "@/features/chat/widget";
import { alertsFor } from "@/lib/alerts";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  const unpaid = data.invoices.filter((i) => i.status === "unpaid");
  const summary = {
    servers: data.services.length,
    online: data.services.filter((x) => x.status === "running").length,
    tickets: data.tickets.filter((t) => t.status !== "closed").length,
    due: unpaid.reduce((sum, i) => sum + i.amount, 0),
    balance: data.balance, b2bBalance: data.b2bBalance, twoFactor: data.twoFactor.enabled,
  };
  const alerts = alertsFor(data).filter((x) => !x.read);
  const owned = [
    ...data.services.map((s) => ({ href: `/servers/${s.id}` as Route, label: `${s.hostname} · ${s.ip}`, icon: icon("/servers") })),
    ...data.domains.map((d) => ({ href: "/domains" as Route, label: d.name, icon: icon("/domains") })),
    ...data.resources.map((r) => ({ href: `/cloud/${r.kind}` as Route, label: `${r.name} · ${r.kind}`, icon: icon(`/cloud/${r.kind}` as Route) })),
    ...data.volumes.map((v) => ({ href: "/volumes" as Route, label: v.name, icon: icon("/volumes") })),
    ...data.tickets.map((t) => ({ href: `/support/${t.id}` as Route, label: `${t.id} · ${t.subject}`, icon: icon("/support") })),
  ];
  const jar = await cookies();
  const saved = jar.get("sidebar")?.value;
  const lang = jar.get("lang")?.value === "bn" ? "bn" : "en";
  const pref: SidebarPref = saved === "open" || saved === "closed" ? saved : "auto";

  return (
    <>
      <Toaster />
      <Shell owned={owned} alerts={alerts} user={user} summary={summary} initialPref={pref} themeButton={<><LangButton lang={lang} /><ThemeButton /></>}>{children}</Shell>
      <ChatWidget messages={data.chat} />
    </>
  );
}
