import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { addRecord, addZone, removeRecord, removeZone } from "@/features/dns/actions";
import { RECORD_TYPES } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "DNS Management" };

const features = [
  ["Multiple domains", "Add and manage several domains from a single dashboard", "M4 5c0-2 16-2 16 0s-16 2-16 0v14c0 2 16 2 16 0V5M4 12c0 2 16 2 16 0"],
  ["Full record support", "Create A, AAAA, CNAME, MX, TXT, SRV and other records", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"],
  ["Instant propagation", "Changes apply to the DNS infrastructure right away", "M13 2L4 14h6l-1 8 9-12h-6z"],
] as const;

export default async function Page() {
  const user = await requireUser();
  const { zones } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="DNS" title="DNS Management" note="Add zones and manage records with instant propagation." />

      <Card className="mb-4 grid items-center gap-6 lg:grid-cols-[1fr_24rem]">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{zones.length ? "Add another domain" : "Start your DNS management"}</h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-mut">Take control of your domain&apos;s DNS. Add a domain and create records in seconds.</p>
        </div>
        <div className="rounded-lg border border-line bg-raise p-4">
          <p className="mb-2 text-sm font-medium">Add a domain</p>
          <ActionForm action={addZone} submit="Add Domain" reset fields={[{ name: "domain", label: "Domain", placeholder: "example.com", wide: true }]} />
        </div>
      </Card>

      <div className="space-y-4">
        {zones.map((z) => (
          <Card key={z.domain}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="break-all text-base font-semibold">{z.domain}</h2>
                <p className="text-xs text-mut">{z.records.length} record{z.records.length === 1 ? "" : "s"}</p>
              </div>
              <ActionForm action={removeZone} hidden={{ domain: z.domain }} submit="Remove domain" variant="danger" small confirm={`Remove ${z.domain} and all of its records?`} />
            </div>
            <ul className="mb-4 space-y-1.5">
              {z.records.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5 text-sm">
                  <b className="w-14 rounded-md bg-raise px-2 py-1 text-center font-mono text-xs font-medium text-accent">{r.type}</b>
                  <span className="w-24 truncate font-mono text-xs font-medium">{r.name}</span>
                  <span className="mr-auto min-w-0 break-all font-mono text-xs">{r.value}</span>
                  <span className="font-mono text-[11px] text-mut">TTL {r.ttl}{r.type === "MX" || r.type === "SRV" ? ` · P${r.priority ?? 0}` : ""}</span>
                  <ActionForm action={removeRecord} hidden={{ domain: z.domain, id: r.id }} submit="Delete" variant="danger" small />
                </li>
              ))}
              {!z.records.length && <li className="rounded-lg border border-dashed border-line p-4 text-center text-sm text-mut">No records yet. Add your first record below.</li>}
            </ul>
            <div className="rounded-lg border border-line bg-raise p-4">
              <p className="mb-3 text-sm font-medium">Add record</p>
              <ActionForm action={addRecord} hidden={{ domain: z.domain }} submit="Add record" reset fields={[
                { name: "type", type: "select", label: "Type", options: RECORD_TYPES }, { name: "name", label: "Name", value: "@" },
                { name: "value", label: "Value", wide: true }, { name: "ttl", type: "number", label: "TTL", value: "3600" }, { name: "priority", type: "number", label: "Priority (MX/SRV)", value: "10" },
              ]} />
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {features.map(([title, text, icon]) => (
          <Card key={title}>
            <span className="mb-3 grid size-9 place-items-center rounded-lg bg-raise text-mut"><Icon d={icon} className="size-[18px]" /></span>
            <h3 className="text-sm font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-mut">{text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
