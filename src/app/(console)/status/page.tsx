import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";

export const metadata: Metadata = { title: "System Status" };

// Sample data. Replace with the real status feed when the backend is connected.
const SYSTEMS = [["Cloud servers — Dhaka", "operational"], ["Cloud servers — Singapore", "operational"], ["Network and peering", "operational"], ["DNS", "operational"], ["Snapshot storage", "maintenance"], ["Billing and payments", "operational"], ["Customer console and API", "operational"]] as const;
const NOTES = [["Scheduled maintenance: snapshot storage", "Friday 02:00–03:00 (Dhaka time). New snapshots may be delayed."], ["Resolved: elevated latency in Singapore", "Routing was restored after 18 minutes."]] as const;

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Home" title="System status" note="Sample status information for the demo." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card title="Services">
          <ul className="space-y-3">
            {SYSTEMS.map(([name, state]) => (
              <li key={name} className="rounded-2xl bg-raise p-4">
                <p className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">{name}<Status value={state} /></p>
                <div aria-hidden className="flex gap-0.5">{Array.from({ length: 45 }, (_, i) => <span key={i} className={`h-6 flex-1 rounded-sm ${state === "maintenance" && i === 44 ? "bg-warn" : "bg-ok/70"}`} />)}</div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Announcements">
          <ol className="space-y-5 border-l-2 border-line pl-4">{NOTES.map(([title, text]) => <li key={title}><b className="block text-sm"><T>{title}</T></b><span className="text-sm text-mut">{text}</span></li>)}</ol>
        </Card>
      </div>
    </>
  );
}
