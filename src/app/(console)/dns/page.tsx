import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { button, Card, Empty, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Icon, ICONS } from "@/components/ui/icon";
import { Tabs } from "@/components/ui/tabs";
import { addRecord, addZone, removeRecord, removeZone } from "@/features/dns/actions";
import { importRecords, updateRecord } from "@/features/platform/actions";
import { applyDnsTemplate } from "@/features/resources/actions";
import { DNS_TEMPLATES } from "@/lib/presets";
import { RECORD_TYPES } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "DNS Zones" };

export default async function Page() {
  const { zones } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Domains" title="DNS zones" note="Add, edit, import and export records.">
        <Drawer label="Add zone" icon={ICONS.plus}><ActionForm action={addZone} submit="Add zone" reset fields={[{ name: "domain", label: "Domain", placeholder: "example.com", wide: true }]} /></Drawer>
      </PageHeader>
      {!zones.length ? <Empty>No zones yet. Use “Add zone” to manage a domain&apos;s DNS.</Empty> : (
        <Tabs tabs={zones.map((z) => ({ label: z.domain, content: (
          <Card title={z.domain} note={`${z.records.length} record(s)`} actions={<>
            <Drawer label="Add record" small icon={ICONS.plus}>
              <ActionForm action={addRecord} hidden={{ domain: z.domain }} submit="Add record" reset fields={[
                { name: "type", type: "select", label: "Type", options: RECORD_TYPES }, { name: "name", label: "Name", value: "@" },
                { name: "value", label: "Value", wide: true }, { name: "ttl", type: "number", label: "TTL", value: "3600" }, { name: "priority", type: "number", label: "Priority (MX/SRV)", value: "10" },
              ]} />
            </Drawer>
            <Drawer label="Templates" small variant="ghost" title="Apply a record template" note="Adds common records. Edit the values to match your setup.">
              <ActionForm action={applyDnsTemplate} hidden={{ domain: z.domain }} submit="Apply template" fields={[{ name: "template", type: "select", label: "Template", options: Object.keys(DNS_TEMPLATES), wide: true }]} />
            </Drawer>
            <Drawer label="Import" small variant="ghost" title="Import records" note="One record per line: TYPE NAME VALUE [TTL]">
              <ActionForm action={importRecords} hidden={{ domain: z.domain }} submit="Import" reset fields={[{ name: "lines", type: "textarea", label: "Records", rows: 8, placeholder: "A www 203.0.113.10 3600\nCNAME blog example.com" }]} />
            </Drawer>
            <a href={`/api/export/zone?domain=${encodeURIComponent(z.domain)}`} className={`${button("ghost")} h-8! px-3! text-xs!`}><Icon d={ICONS.download} className="size-3.5" /> <T>Export</T></a>
            <ActionForm action={removeZone} hidden={{ domain: z.domain }} submit="Remove zone" variant="danger" small confirm={`Remove ${z.domain} and all of its records?`} />
          </>}>
            <DataTable name={`dns-${z.domain}`} empty="No records yet." columns={["Type", "Name", "Value", "TTL", "Actions"]} rows={z.records.map((r) => ({
              key: r.id, tag: r.type, search: `${r.type} ${r.name} ${r.value}`, sort: [r.type, r.name, r.value, r.ttl, ""],
              cells: [
                <b key="t" className="rounded-lg bg-accent/12 px-2 py-1 font-mono text-xs text-accent">{r.type}</b>,
                <span key="n" className="font-mono text-xs">{r.name}</span>,
                <span key="v" className="break-all font-mono text-xs">{r.value}<T>{r.type === "MX" || r.type === "SRV" ? ` (priority ${r.priority ?? 0})` : ""}</T></span>,
                r.ttl,
                <span key="a" className="flex gap-2">
                  <Drawer label="Edit" small variant="ghost" title={`${r.type} ${r.name}`}><ActionForm action={updateRecord} hidden={{ domain: z.domain, id: r.id }} submit="Save" fields={[{ name: "value", label: "Value", value: r.value, wide: true }, { name: "ttl", type: "number", label: "TTL", value: String(r.ttl), wide: true }]} /></Drawer>
                  <ActionForm action={removeRecord} hidden={{ domain: z.domain, id: r.id }} submit="Delete" variant="danger" small confirm={`Delete ${r.type} ${r.name}?`} />
                </span>,
              ],
            }))} />
          </Card>
        ) }))} />
      )}
    </>
  );
}
