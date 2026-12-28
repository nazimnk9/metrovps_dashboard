import { Meter } from "@/components/ui/chart";
import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Flag } from "@/components/ui/flag";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { bulkPower } from "@/features/platform/actions";
import { date, money } from "@/lib/catalog";
import type { Service } from "@/lib/types";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Servers" };

const perMonth = (s: Service) => (s.cycle === "monthly" ? s.price : s.cycle === "yearly" ? s.price / 12 : s.price * 730);

export default async function Page() {
  const { services } = (await loadAccount()).data;
  const running = services.filter((s) => s.status === "running").length;
  const next = [...services].sort((a, b) => a.nextDue.localeCompare(b.nextDue))[0];

  return (
    <>
      <PageHeader eyebrow="Compute" title="Servers" note="Select several servers to start, stop or reboot them together.">
        <a href="/api/export/services" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Export CSV</T></a>
        <Link href="/deploy" className={button()}><Icon d={ICONS.plus} className="size-4" /> <T>Order server</T></Link>
      </PageHeader>
      <Stats items={[
        { label: "Total servers", value: services.length, icon: ICONS.server },
        { label: "Running now", value: running, icon: ICONS.activity, tone: "bg-ok/12 text-ok" },
        { label: "Est. monthly", value: <Taka value={Math.round(services.reduce((n, s) => n + perMonth(s), 0))} />, icon: ICONS.card, tone: "bg-warn/12 text-warn" },
        { label: "Next renewal", value: <span className="text-lg"><T>{next ? date(next.nextDue) : "—"}</T></span>, icon: ICONS.clock },
      ]} />
      <Card>
        <DataTable name="servers" empty="No servers yet. Order your first one."
          bulk={{ action: bulkPower, options: [{ value: "start", label: "Start" }, { value: "reboot", label: "Reboot" }, { value: "stop", label: "Stop" }] }}
          columns={["Server", "IP address", "Load", "Price", "Next due", "Status"]}
          rows={services.map((s) => ({
            key: s.id, tag: s.status, search: `${s.plan} ${s.hostname} ${s.ip} ${s.os} ${s.tags?.join(" ") ?? ""}`,
            details: [["IP address", s.ip], ["Region", s.region], ["Processor", s.processor], ["Operating system", s.os], ["Plan", s.plan], ["Billing", `${money(s.price)} ${s.cycle}`], ["Next due", date(s.nextDue)], ["Memory", `${s.ramUsed}%`], ["Disk", `${s.diskUsed}%`], ["Snapshots", s.snapshots.length], ["Tags", s.tags?.join(", ") || "—"], ["Notes", s.note || "—"], ["Server ID", s.id]],
            sort: [s.hostname, s.ip, s.cpu.at(-1) ?? 0, s.price, s.nextDue, s.status],
            cells: [
              <Link key="h" href={`/servers/${s.id}`} className="flex items-center gap-3">
                <Flag region={s.region} className="h-7 w-11 max-sm:hidden" />
                <span className="min-w-0">
                  <b className="block break-all hover:text-accent">{s.hostname}</b>
                  <span className="text-xs text-mut">{s.plan} · {s.os}</span>
                  {s.tags?.map((t) => <span key={t} className="ml-1.5 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">{t}</span>)}
                </span>
              </Link>,
              <span key="i" className="font-mono text-xs">{s.ip}</span>,
              <span key="c" className="flex items-center gap-2"><Meter value={s.cpu.at(-1) ?? 0} label="CPU" className="h-2 w-20!" /><span className="font-mono text-xs">{s.cpu.at(-1)}%</span></span>,
              <span key="p"><Taka value={s.price} /><span className="block text-xs capitalize text-mut">{s.cycle}</span></span>,
              date(s.nextDue),
              <span key="s" className="flex flex-wrap items-center gap-1.5"><Status value={s.status} />{s.locked && <Status value="locked" />}{s.rescue && <Status value="rescue" />}</span>,
            ],
          }))} />
      </Card>
    </>
  );
}
