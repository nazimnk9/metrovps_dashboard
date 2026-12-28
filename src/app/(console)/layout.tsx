import { Toaster } from "@/components/ui/toaster";
import type { Route } from "next";
import { cookies } from "next/headers";
import type { Alert } from "@/components/layout/notifications";
import { Ambient } from "@/components/layout/ambient";
import { Shell, type SidebarPref } from "@/components/layout/shell";
import { Spotlight } from "@/components/layout/spotlight";
import { ThemeButton } from "@/components/layout/theme-button";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  const unpaid = data.invoices.filter((i) => i.status === "unpaid");
  const answered = data.tickets.filter((t) => t.status === "answered");
  const summary = {
    servers: data.services.length,
    online: data.services.filter((x) => x.status === "running").length,
    tickets: data.tickets.filter((t) => t.status !== "closed").length,
    due: unpaid.reduce((sum, i) => sum + i.amount, 0),
    balance: data.balance, b2bBalance: data.b2bBalance, twoFactor: data.twoFactor.enabled,
  };
  const alerts: Alert[] = [
    ...unpaid.map((i): Alert => ({ text: `Invoice ${i.id} is unpaid`, href: "/billing" })),
    ...answered.map((t): Alert => ({ text: `Support replied: ${t.subject}`, href: `/support/${t.id}` as Route })),
    ...(data.twoFactor.enabled ? [] : [{ text: "Turn on two-factor authentication", href: "/security/2fa" } as Alert]),
  ];
  const saved = (await cookies()).get("sidebar")?.value;
  const pref: SidebarPref = saved === "open" || saved === "closed" ? saved : "auto";

  return (
    <>
      <Ambient />
      <Spotlight />
      <Toaster />
      <Shell alerts={alerts} user={user} summary={summary} initialPref={pref} themeButton={<ThemeButton />}>{children}</Shell>
    </>
  );
}
