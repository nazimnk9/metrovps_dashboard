import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { addRecord, addZone, removeRecord, removeZone } from "@/features/dns/actions";
import { RECORD_TYPES } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "DNS Management" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

const features = [["Domain Management", "Add and manage multiple domains from a single dashboard"], ["Full DNS Support", "Create A, AAAA, CNAME, MX, TXT, SRV and other records"], ["Instant Propagation", "Changes apply to the DNS infrastructure right away"]];

export default async function Page() {
  const { zones } = (await account()).data;
  return (
    <>
      <PageHeader title="DNS Management" />
      <section className="brand-hero mb-4 animate-rise rounded-3xl p-7 text-white">
        <h2 className="text-2xl font-bold">{zones.length ? "Add another domain" : "Start Your DNS Journey"}</h2>
        <p className="mb-4 mt-1 max-w-xl text-sm text-white/85">Take control of your domain&apos;s DNS. Add a domain and create records in seconds.</p>
        <div className="max-w-md rounded-2xl bg-panel p-4 text-fg"><ActionForm action={addZone} submit="+ Add Domain" reset fields={[{ name: "domain", placeholder: "example.com", wide: true }]} /></div>
      </section>
      <div className="space-y-4">
        {zones.map((z) => (
          <Card key={z.domain} className="animate-rise">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="break-all text-lg font-bold">{z.domain}</h2>
              <ActionForm action={removeZone} hidden={{ domain: z.domain }} submit="Remove domain" variant="danger" small confirm={`Remove ${z.domain} and all of its records?`} />
            </div>
            <ul className="mb-4 space-y-2">
              {z.records.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-panel/70 p-3 text-sm">
                  <b className="w-14 text-accent">{r.type}</b><span className="w-28 truncate font-semibold">{r.name}</span>
                  <span className="mr-auto min-w-0 break-all font-mono text-xs">{r.value}</span><span className="text-xs text-mut">TTL {r.ttl}{r.type === "MX" || r.type === "SRV" ? ` · Priority ${r.priority ?? 0}` : ""}</span>
                  <ActionForm action={removeRecord} hidden={{ domain: z.domain, id: r.id }} submit="Delete" variant="danger" small />
                </li>
              ))}
              {!z.records.length && <li className="text-sm text-mut">No records yet.</li>}
            </ul>
            <ActionForm action={addRecord} hidden={{ domain: z.domain }} submit="Add record" reset fields={[
              { name: "type", type: "select", label: "Type", options: RECORD_TYPES }, { name: "name", label: "Name", value: "@" },
              { name: "value", label: "Value", wide: true }, { name: "ttl", type: "number", label: "TTL", value: "3600" }, { name: "priority", type: "number", label: "Priority (MX/SRV)", value: "10" },
            ]} />
          </Card>
        ))}
      </div>
      <div className="stagger mt-4 grid gap-4 md:grid-cols-3">
        {features.map(([title, text]) => <Card key={title} className="spot text-center hover:-translate-y-1"><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-mut">{text}</p></Card>)}
      </div>
    </>
  );
}
