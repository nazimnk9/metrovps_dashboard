import { notFound } from "next/navigation";
import { Card, PageHeader, Status } from "@/components/ui";
import { PowerControls } from "@/features/services/power-controls";
import { Sparkline } from "@/features/services/sparkline";
import { date, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export default async function Page({ params }: PageProps<"/servers/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const service = (await backend().getAccount(user.id)).services.find((s) => s.id === id);
  if (!service) notFound();
  const info = [["IP address", service.ip], ["Region", service.region], ["Processor", service.processor], ["Operating system", service.os], ["Billing", `${money(service.price)} ${service.cycle}`], ["Next due", date(service.nextDue)]];
  return (
    <>
      <PageHeader title={service.hostname} note={`VPS - ${service.plan}`}><Status value={service.status} /></PageHeader>
      <div className="stagger grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold">CPU <span className="text-mut">{service.cpu.at(-1)}%</span></h2>
          <Sparkline values={service.cpu} className="h-48" />
        </Card>
        <Card className="space-y-5">
          {([["Memory", service.ramUsed], ["Disk", service.diskUsed]] as const).map(([label, value]) => (
            <div key={label}>
              <p className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="text-mut">{value}%</span></p>
              <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-2 w-full overflow-hidden rounded-full bg-raise" aria-hidden><rect width={value} height="4" className="origin-left animate-grow fill-accent" /></svg>
            </div>
          ))}
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold">Details</h2>
          <dl className="rows text-sm sm:grid-cols-2">{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Card>
        <Card><h2 className="mb-4 text-lg font-bold">Power</h2><PowerControls service={service} /></Card>
      </div>
    </>
  );
}
