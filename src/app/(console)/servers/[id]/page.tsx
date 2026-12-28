import { Meter } from "@/components/ui/chart";
import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { button, Card, cx, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon, ICONS } from "@/components/ui/icon";
import { Tabs } from "@/components/ui/tabs";
import { assignFirewall, destroyServer, rebuildServer, renameServer, resetRootPassword, resizeServer, setServerFlag } from "@/features/platform/actions";
import { cloneServer, mountImage, runScript, setBillingCycle, setCancellation, setServerNote } from "@/features/resources/actions";
import { setAutoBackup } from "@/features/services/actions";
import { PowerControls } from "@/features/services/power-controls";
import { Snapshots } from "@/features/services/snapshots";
import { UsageHistory } from "@/features/monitoring/history";
import { Terminal } from "@/features/services/terminal";
import { APPLICATIONS, date, money, PLANS, priceFor, SYSTEMS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Server details" };

function Gauge({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="mb-1.5 flex justify-between text-sm"><span className="font-semibold text-mut"><T>{label}</T></span><b className="tabular-nums">{value}%</b></p>
      <Meter value={value} label={label} className="h-3" />
    </div>
  );
}

export default async function Page({ params }: PageProps<"/servers/[id]">) {
  const { id } = await params;
  const { data } = await loadAccount();
  const s = data.services.find((x) => x.id === id);
  if (!s) notFound();
  const events = data.activity.filter((e) => e.href === `/servers/${s.id}`).slice(0, 8);
  const volumes = data.volumes.filter((v) => v.serviceId === s.id);
  const firewall = data.firewalls.find((f) => f.id === s.firewallId);
  const images = [...SYSTEMS.flatMap((o) => o.versions.map((v) => `${o.name} ${v}`)), ...APPLICATIONS];
  const quota = PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth ?? 0;
  const traffic = s.trafficUsed ?? 0;
  const info = [["IP address", s.ip], ["Region", s.region], ["Processor", s.processor], ["Operating system", s.os], ["Plan", s.plan], ["Billing", `${money(s.price)} ${s.cycle}`], ["Next due", date(s.nextDue)], ["Server ID", s.id], ["Traffic this month", `${traffic} of ${quota} GB (sample)`]];
  const hidden = { id: s.id };
  const scripts = data.resources.filter((r) => r.kind === "scripts" && r.status === "active");

  return (
    <>
      <PageHeader eyebrow={`Server · ${s.plan}`} title={s.hostname} note={`${s.ip} · ${s.region} · ${s.os}`}>
        <Status value={s.status} />
        {s.locked && <Status value="locked" />}
        {s.rescue && <Status value="rescue" />}
        <Link href="/servers" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> <T>Servers</T></Link>
      </PageHeader>

      <Tabs tabs={[
        { label: "Overview", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <Card className="xl:col-span-8" title="Usage history" note="Sample data"><UsageHistory seed={s.id} cpu={s.cpu.at(-1) ?? 0} ram={s.ramUsed} traffic={quota ? Math.min(100, Math.round((traffic / quota) * 100)) : 0} /></Card>
            <Card className="xl:col-span-4" title="Resources">
              <div className="grid gap-4"><Gauge label="CPU" value={s.cpu.at(-1) ?? 0} /><Gauge label="Memory" value={s.ramUsed} /><Gauge label="Disk" value={s.diskUsed} /><Gauge label="Traffic" value={quota ? Math.min(100, Math.round((traffic / quota) * 100)) : 0} /></div>
              <div className="mt-6 border-t border-line pt-5"><PowerControls service={s} /></div>
            </Card>
            <Card className="xl:col-span-8" title="Details"><dl className="rows text-sm sm:grid-cols-2">{info.map(([k, v]) => <div key={k}><dt><T>{k}</T></dt><dd>{v}</dd></div>)}</dl></Card>
            <Card className="xl:col-span-4" title="Recent activity">
              {events.length ? (
                <ol className="space-y-4 border-l-2 border-line pl-4">{events.map((e) => <li key={e.id} className="text-sm"><b className="block">{e.action}</b><span className="break-words text-xs text-mut">{e.detail}</span></li>)}</ol>
              ) : <Empty><T>No changes recorded yet.</T></Empty>}
            </Card>
          </div>
        ) },
        { label: "Console", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <Card className="xl:col-span-8" title="Web console" note="Simulated shell for the demo. It does not connect to a real machine."><Terminal hostname={s.hostname} ip={s.ip} os={s.os} running={s.status === "running"} /></Card>
            <Card className="xl:col-span-4" title="Access">
              <p className="mb-2 text-sm font-semibold"><T>SSH command</T></p>
              <div className="flex gap-2"><input readOnly value={`ssh root@${s.ip}`} aria-label="SSH command" className="field font-mono" /><CopyButton value={`ssh root@${s.ip}`} /></div>
              <p className="mb-3 mt-6 text-sm text-mut"><T>Forgot the root password? Create a new one. It is shown once.</T></p>
              <ActionForm action={resetRootPassword} hidden={hidden} submit="Reset root password" variant="ghost" confirm={`Reset the root password of ${s.hostname}? The old one stops working.`} />
            </Card>
          </div>
        ) },
        { label: "Backups", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <Snapshots service={s} />
            <Card className="xl:col-span-4" title="Automatic backup">
              <ActionForm key={String(s.autoBackup)} action={setAutoBackup} hidden={hidden} submit="Save" fields={[{ name: "enabled", type: "toggle", label: "Daily snapshot", checked: s.autoBackup }]} />
            </Card>
          </div>
        ) },
        { label: "Networking & storage", content: (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <Card title="Firewall" note={firewall ? `${firewall.rules.length} rules applied` : "No firewall: all traffic is allowed"} actions={<Link href="/firewalls" className={button("ghost")}><T>Manage firewalls</T></Link>}>
              <ActionForm key={s.firewallId ?? "none"} action={assignFirewall} hidden={hidden} submit="Apply"
                fields={[{ name: "firewallId", type: "select", label: "Firewall", value: s.firewallId ?? "", options: [{ value: "", label: "None" }, ...data.firewalls.map((f) => ({ value: f.id, label: f.name }))], wide: true }]} />
            </Card>
            <Card title="Attached volumes" actions={<Link href="/volumes" className={button("ghost")}><T>Manage volumes</T></Link>}>
              {volumes.length ? <dl className="rows text-sm">{volumes.map((v) => <div key={v.id}><dt>{v.name}</dt><dd>{v.sizeGb} <T>GB</T></dd></div>)}</dl> : <Empty><T>No volumes attached.</T></Empty>}
            </Card>
          </div>
        ) },
        { label: "Settings", content: (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <Card title="Name and tags">
              <ActionForm action={renameServer} hidden={hidden} submit="Save" fields={[{ name: "hostname", label: "Hostname", value: s.hostname, wide: true }, { name: "tags", label: "Tags", value: s.tags?.join(", "), placeholder: "production, web", hint: "Comma separated", wide: true }]} />
            </Card>
            <Card title="Resize" note="Change CPU, RAM and disk">
              <ActionForm key={s.plan} action={resizeServer} hidden={hidden} submit="Resize server" confirm="The server restarts to apply the new plan."
                fields={[{ name: "planId", type: "select", label: "New plan", value: PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.id, wide: true,
                  options: PLANS.filter((p) => p.processor === s.processor).map((p) => ({ value: p.id, label: `${p.name} — ${p.cpu} vCPU, ${p.ram} GB, ${money(priceFor(p, s.cycle))}` })) }]} />
            </Card>
            <Card title="Notes" note="Only visible to your account">
              <ActionForm key={s.note ?? ""} action={setServerNote} hidden={hidden} submit="Save note" fields={[{ name: "note", type: "textarea", label: "Note", value: s.note, rows: 4 }]} />
            </Card>
            <Card title="ISO / custom image" note={s.iso ? "An image is mounted" : "Nothing mounted"} actions={<Link href="/cloud/images" className={button("ghost")}><T>Manage images</T></Link>}>
              <ActionForm key={s.iso ?? "none"} action={mountImage} hidden={hidden} submit="Apply" fields={[{ name: "imageId", type: "select", label: "Image", value: s.iso ?? "", wide: true, options: [{ value: "", label: "None" }, ...data.resources.filter((r) => r.kind === "images").map((r) => ({ value: r.id, label: r.name }))] }]} />
            </Card>
            <Card title="Startup script" note={scripts.length ? "Run a saved script on this server" : "No active scripts saved"} actions={<Link href="/cloud/scripts" className={button("ghost")}><T>Manage scripts</T></Link>}>
              {scripts.length > 0 && <ActionForm action={runScript} hidden={hidden} submit="Run script" confirm={`Run the script on ${s.hostname}?`} fields={[{ name: "scriptId", type: "select", label: "Script", wide: true, options: scripts.map((r) => ({ value: r.id, label: r.name })) }]} />}
            </Card>
            <Card title="Cancellation" note={s.cancelAtEnd ? `Scheduled for ${date(s.nextDue)}` : "Keep the server until the paid period ends"}>
              <ActionForm key={String(s.cancelAtEnd)} action={setCancellation} hidden={{ ...hidden, cancel: String(!s.cancelAtEnd) }} submit={s.cancelAtEnd ? "Keep this server" : "Cancel at period end"} variant={s.cancelAtEnd ? "primary" : "ghost"} confirm={s.cancelAtEnd ? undefined : "Schedule this server for cancellation?"} />
            </Card>
            <Card title="Billing cycle">
              <ActionForm key={s.cycle} action={setBillingCycle} hidden={hidden} submit="Change cycle" fields={[{ name: "cycle", type: "select", label: "Cycle", value: s.cycle, wide: true, options: (["hourly", "monthly", "yearly"] as const).map((c) => ({ value: c, label: c })) }]} />
            </Card>
            <Card title="Clone server" note="New server with the same plan, region and image">
              <ActionForm action={cloneServer} hidden={hidden} submit="Clone" reset confirm="A new server is created and invoiced." fields={[{ name: "hostname", label: "New hostname", placeholder: "copy.example.com", wide: true }]} />
            </Card>
            <Card title="Rebuild" note="Reinstall the operating system. All data on the disk is erased.">
              <ActionForm action={rebuildServer} hidden={hidden} submit="Rebuild" variant="danger" confirm={`Erase ${s.hostname} and install the chosen image?`}
                fields={[{ name: "os", type: "select", label: "Image", options: images, value: images.includes(s.os) ? s.os : undefined, wide: true }]} />
            </Card>
            <Card title="Protection and recovery">
              <div className="flex flex-wrap gap-3">
                <ActionForm key={`l${s.locked}`} action={setServerFlag} hidden={{ ...hidden, flag: "locked", on: String(!s.locked) }} submit={s.locked ? "Unlock server" : "Lock server"} variant="ghost" />
                <ActionForm key={`r${s.rescue}`} action={setServerFlag} hidden={{ ...hidden, flag: "rescue", on: String(!s.rescue) }} submit={s.rescue ? "Leave rescue mode" : "Boot rescue mode"} variant="ghost" />
              </div>
              <p className="mt-3 text-xs text-mut"><T>A locked server cannot be stopped, rebuilt or destroyed.</T></p>
            </Card>
            <Card className="ring-2 ring-bad/30 xl:col-span-2" title="Destroy server" note="Permanent. The server, its IP address and snapshots are removed.">
              <ActionForm action={destroyServer} hidden={hidden} submit="Destroy server" variant="danger" confirm="This cannot be undone."
                fields={[{ name: "confirmName", label: `Type ${s.hostname} to confirm`, wide: true }]} />
            </Card>
          </div>
        ) },
      ]} />
    </>
  );
}
