import type { Metadata, Route } from "next";
import Link from "next/link";
import { button, Card, cx, PageHeader } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import type { ActivityEntry, ActivityKind } from "@/lib/types";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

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

const dayName = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });

export default async function Page() {
  const user = await requireUser();
  const { activity } = await backend().getAccount(user.id);

  const days: { day: string; items: ActivityEntry[] }[] = [];
  for (const entry of activity) {
    const day = dayName(entry.at);
    const last = days.at(-1);
    if (last?.day === day) last.items.push(entry);
    else days.push({ day, items: [entry] });
  }

  return (
    <>
      <PageHeader eyebrow="Overview" title="Activity Log" note="Every change made on your account, newest first.">
        <a href="/api/export/activity" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> Export CSV</a>
      </PageHeader>

      {days.length ? (
        <div className="stagger space-y-4">
          {days.map((group) => (
            <Card key={group.day}>
              <h2 className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-mut">
                {group.day}
                <span className="font-normal normal-case tracking-normal">{group.items.length} event{group.items.length === 1 ? "" : "s"}</span>
              </h2>
              <ul className="divide-y divide-line">
                {group.items.map((entry) => {
                  const kind = KIND[entry.kind];
                  return (
                    <li key={entry.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className={cx("grid size-9 shrink-0 place-items-center rounded-lg", kind.tone)}><Icon d={kind.icon} className="size-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-medium">{entry.action}</span>
                        <span className="mt-0.5 block break-words text-xs text-mut">{entry.detail}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3 max-sm:w-full max-sm:justify-end max-sm:pl-12">
                        <span className="font-mono text-xs tabular-nums text-mut">{clock(entry.at)}</span>
                        {entry.href && <Link href={entry.href as Route} className="text-xs font-semibold text-accent hover:underline">Open</Link>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <p className="flex flex-col items-center gap-3 py-10 text-center text-sm text-mut">
            <span className="grid size-10 place-items-center rounded-lg bg-raise"><Icon d={ICONS.history} className="size-[18px]" /></span>
            No activity yet. Changes you make appear here.
          </p>
        </Card>
      )}
    </>
  );
}
