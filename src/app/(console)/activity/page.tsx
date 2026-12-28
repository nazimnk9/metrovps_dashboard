import { T } from "@/components/i18n";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { button, Card, cx, PageHeader } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import type { ActivityKind } from "@/lib/types";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Activity Log" };

const KIND: Record<ActivityKind, { icon: string; tone: string }> = {
  server: { icon: ICONS.server, tone: "bg-accent/10 text-accent" },
  billing: { icon: ICONS.card, tone: "bg-ok/10 text-ok" },
  domain: { icon: ICONS.globe, tone: "bg-accent/10 text-accent" },
  dns: { icon: ICONS.network, tone: "bg-accent/10 text-accent" },
  security: { icon: ICONS.shield, tone: "bg-warn/10 text-warn" },
  support: { icon: ICONS.ticket, tone: "bg-accent/10 text-accent" },
  account: { icon: ICONS.user, tone: "bg-raise text-mut" },
};

export default async function Page() {
  const { activity } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Home" title="Activity log" note="Every change on your account. Filter by area or search.">
        <a href="/api/export/activity" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Export CSV</T></a>
      </PageHeader>
      <Card>
        <DataTable name="activity" empty="No activity yet." columns={["Event", "Detail", "When", "Open"]} rows={activity.map((e) => ({
          key: e.id, tag: e.kind, search: `${e.action} ${e.detail} ${e.kind}`, sort: [e.action, e.detail, e.at, ""],
          cells: [
            <span key="a" className="flex items-center gap-3"><span className={cx("grid size-9 shrink-0 place-items-center rounded-xl", KIND[e.kind].tone)}><Icon d={KIND[e.kind].icon} className="size-4" /></span><b>{e.action}</b></span>,
            e.detail, dateTime(e.at), e.href ? <Link key="o" href={e.href as Route} className="text-xs font-bold text-accent hover:underline"><T>Open</T></Link> : "—",
          ],
        }))} />
      </Card>
    </>
  );
}
