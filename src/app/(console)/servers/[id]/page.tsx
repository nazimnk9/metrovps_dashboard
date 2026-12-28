import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { StatTile } from "@/components/ui/card-parts";
import { Icon, ICONS } from "@/components/ui/icon";
import { PowerControls } from "@/features/services/power-controls";
import { setAutoBackup } from "@/features/services/actions";
import { Snapshots } from "@/features/services/snapshots";
import { Sparkline } from "@/features/services/sparkline";
import { date, dateTime, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Service details" };

function Gauge({ label, note, value }: { label: string; note: string; value: number }) {
  return (
    <div className="flex items-center gap-4">
      <div className="relative grid size-[4.5rem] shrink-0 place-items-center">
        <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r="15" className="fill-none stroke-raise" strokeWidth="3.5" />
          <circle cx="18" cy="18" r="15" pathLength={100} strokeDasharray={`${value} 100`} className="fill-none stroke-accent" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
        <span className="font-mono text-sm font-semibold tabular-nums">{value}%</span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-mut">{note}</p>
      </div>
    </div>
  );
}

export default async function Page({ params }: PageProps<"/servers/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const account = await backend().getAccount(user.id);
  const service = account.services.find((s) => s.id === id);
  if (!service) notFound();
  const events = account.activity.filter((e) => e.href === `/servers/${service.id}`).slice(0, 5);

  const info = [
    ["IP address", service.ip], ["Region", service.region], ["Processor", service.processor], ["Operating system", service.os],
    ["Plan", service.plan], ["Billing", `${money(service.price)} ${service.cycle}`], ["Next due", date(service.nextDue)], ["Service ID", service.id],
  ];
  const cpu = service.cpu.at(-1) ?? 0;
  const lastBackup = service.snapshots[0];

  return (
    <>
      <PageHeader eyebrow={`Service · VPS ${service.plan}`} title={service.hostname} note={`${service.region} · ${service.os} · next due ${date(service.nextDue)}`}>
        <Status value={service.status} />
        <Link href="/servers" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> My Services</Link>
      </PageHeader>

      <div className="stagger mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="CPU load" value={`${cpu}%`} icon={ICONS.cpu} />
        <StatTile label="Memory used" value={`${service.ramUsed}%`} icon={ICONS.server} tone="bg-sky/15 text-accent" />
        <StatTile label="Disk used" value={`${service.diskUsed}%`} icon={ICONS.activity} tone="bg-warn/12 text-warn" />
        <StatTile label="Snapshots" value={service.snapshots.length} icon={ICONS.history} tone="bg-ok/12 text-ok" />
      </div>

      <div className="stagger grid items-start gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">CPU performance</h2>
              <p className="mt-0.5 text-xs text-mut">Recent samples · latest {cpu}%</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-ok/10 px-2 py-0.5 text-xs font-medium text-ok">
              <span aria-hidden className="size-1.5 rounded-full bg-current" />Live
            </span>
          </div>
          <Sparkline values={service.cpu} className="h-44" />
        </Card>
        <Card className="space-y-6 xl:col-span-4">
          <h2 className="text-base font-semibold">Resources</h2>
          <Gauge label="Memory" note="of assigned RAM" value={service.ramUsed} />
          <Gauge label="Disk" note="of NVMe storage" value={service.diskUsed} />
        </Card>
        <Card className="xl:col-span-8">
          <h2 className="mb-3 text-base font-semibold">Details</h2>
          <dl className="rows text-sm sm:grid-cols-2">
            {info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={k === "IP address" || k === "Service ID" ? "font-mono" : undefined}>{v}</dd></div>)}
          </dl>
        </Card>
        <Card className="xl:col-span-4">
          <h2 className="mb-2 text-base font-semibold">Power controls</h2>
          <p className="mb-5 text-sm text-mut">Start, reboot or stop this server. Changes apply instantly in demo mode.</p>
          <PowerControls service={service} />
          <div className="mt-6 rounded-lg border border-line bg-raise p-3.5 text-xs text-mut">
            <p className="flex items-center gap-2 text-sm font-medium text-fg"><Icon d={ICONS.terminal} className="size-4 text-accent" /> SSH access</p>
            <p className="mt-2 break-all font-mono text-[13px]">ssh root@{service.ip}</p>
          </div>
        </Card>

        <Snapshots service={service} />

        <Card className="xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Recent activity</h2>
              <p className="mt-0.5 text-xs text-mut">Last backup {lastBackup ? dateTime(lastBackup.createdAt) : "never"}</p>
            </div>
          </div>
          {events.length ? (
            <ul className="mt-3 divide-y divide-line">
              {events.map((e) => (
                <li key={e.id} className="py-2.5 text-sm">
                  <p className="font-medium">{e.action}</p>
                  <p className="mt-0.5 break-words text-xs text-mut">{e.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-mut">No changes recorded for this server yet.</p>
          )}
          <div className="mt-4 border-t border-line pt-4">
            <ActionForm key={String(service.autoBackup)} action={setAutoBackup} hidden={{ id: service.id }} submit="Save"
              fields={[{ name: "enabled", type: "toggle", label: "Daily automatic backup", checked: service.autoBackup }]} />
          </div>
          <Link href="/activity" className="mt-3 inline-block text-sm font-medium text-accent hover:underline">View full activity log</Link>
        </Card>
      </div>
    </>
  );
}
