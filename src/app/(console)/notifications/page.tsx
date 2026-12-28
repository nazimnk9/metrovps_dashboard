import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, cx, Empty, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { markAlerts } from "@/features/platform/actions";
import { alertsFor } from "@/lib/alerts";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Notifications" };

export default async function Page() {
  const alerts = alertsFor((await loadAccount()).data);
  const unread = alerts.filter((a) => !a.read);
  return (
    <>
      <PageHeader eyebrow="Home" title="Notifications" note={`${unread.length} unread`}>
        <Link href="/settings" className={button("ghost")}><T>Email preferences</T></Link>
        {unread.length > 0 && <ActionForm action={markAlerts} hidden={{ ids: unread.map((a) => a.id).join("\n") }} submit="Mark all read" />}
      </PageHeader>
      <Card>
        {alerts.length ? (
          <ul className="space-y-2">
            {alerts.map((a) => (
              <li key={a.id} className={cx("flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm", a.read ? "bg-raise text-mut" : "bg-accent/8 font-semibold")}>
                <span aria-hidden className={cx("size-2.5 rounded-full", a.read ? "bg-line-strong" : "bg-accent")} />
                <Link href={a.href} className="mr-auto hover:text-accent">{a.text}</Link>
                {!a.read && <ActionForm action={markAlerts} hidden={{ ids: a.id }} submit="Mark read" variant="ghost" small />}
              </li>
            ))}
          </ul>
        ) : <Empty><T>You are all caught up.</T></Empty>}
      </Card>
    </>
  );
}
