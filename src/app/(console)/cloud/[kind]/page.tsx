import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm, type FieldSpec } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { bulkResources, cloneResource, createResource, deleteResource, resetResourceSecret, runResource, toggleResource, updateResource } from "@/features/resources/actions";
import { date } from "@/lib/catalog";
import { resourceKind, type ResourceField } from "@/lib/resources";
import type { Service } from "@/lib/types";
import { loadAccount } from "@/server/account";

export async function generateMetadata({ params }: PageProps<"/cloud/[kind]">): Promise<Metadata> {
  return { title: resourceKind((await params).kind)?.title ?? "Not found" };
}

const formField = (f: ResourceField, services: Service[], value?: string): FieldSpec => {
  const options = f.type === "server" ? services.map((s) => ({ value: s.id, label: s.hostname })) : f.options;
  return {
    name: f.name, label: f.label, hint: f.hint, wide: true, options,
    type: f.type === "select" || f.type === "server" ? "select" : f.type === "number" || f.type === "textarea" ? f.type : "text",
    value: value ?? f.value,
  };
};

export default async function Page({ params }: PageProps<"/cloud/[kind]">) {
  const { kind } = await params;
  const spec = resourceKind(kind);
  if (!spec) notFound();
  const { data } = await loadAccount();
  const items = data.resources.filter((r) => r.kind === kind);
  const monthly = items.reduce((n, r) => n + (spec.price?.(r.props) ?? 0), 0);
  const columns = spec.fields.filter((f) => f.name !== "name").slice(0, 3);
  const editable = spec.fields.filter((f) => !f.fixed);
  const needsServer = spec.fields.some((f) => f.type === "server") && !data.services.length;
  const show = (f: ResourceField, value = "") => (f.type === "server" ? data.services.find((s) => s.id === value)?.hostname ?? "removed" : value);

  return (
    <>
      <PageHeader eyebrow={spec.group} title={spec.title} note={`${spec.note} Demo: entries are recorded, nothing is provisioned.`}>
        {!needsServer && (
          <Drawer label={`New ${spec.one}`} icon={ICONS.plus}>
            <ActionForm action={createResource} hidden={{ kind }} submit="Create" reset fields={spec.fields.map((f) => formField(f, data.services))} />
          </Drawer>
        )}
      </PageHeader>
      <Stats items={[
        { label: "Total", value: items.length, icon: spec.icon },
        { label: "Active", value: items.filter((r) => r.status === "active").length, icon: ICONS.check, tone: "bg-ok/12 text-ok" },
        { label: "Paused", value: items.filter((r) => r.status === "paused").length, icon: ICONS.pause, tone: "bg-warn/12 text-warn" },
        { label: "Monthly cost", value: <Taka value={monthly} />, icon: ICONS.card },
      ]} />
      {needsServer && <Empty><T>Order a server first.</T></Empty>}
      <Card>
        <DataTable bulk={{ action: bulkResources, options: [{ value: "pause", label: "Pause" }, { value: "resume", label: "Resume" }, { value: "delete", label: "Delete" }] }} name={kind} empty={`No ${spec.title.toLowerCase()} yet.`} columns={["Name", ...columns.map((f) => f.label), "Created", "Status", "Actions"]} rows={items.map((r) => ({
          key: r.id, tag: r.status, search: `${r.name} ${Object.values(r.props).join(" ")}`,
          details: [...spec.fields.filter((f) => f.name !== "name" && !columns.includes(f)).map((f): [string, React.ReactNode] => [f.label, show(f, r.props[f.name])]), ["Monthly cost", <Taka key="c" value={spec.price?.(r.props) ?? 0} className="text-sm" />], ["ID", r.id]],
          sort: [r.name, ...columns.map((f) => show(f, r.props[f.name])), r.created, r.status, ""],
          cells: [
            <b key="n" className="break-all">{r.name}</b>,
            ...columns.map((f) => (f.type === "textarea" ? <code key={f.name} className="block max-w-72 truncate font-mono text-xs">{r.props[f.name]}</code> : show(f, r.props[f.name]))),
            date(r.created),
            <Status key="s" value={r.status === "active" ? "active" : "off"} />,
            <Drawer key="m" label="Manage" small variant="ghost" title={r.name} note={spec.one} keepOpen={!!spec.secret}>
              <div className="space-y-6">
                <dl className="rows text-sm">{spec.fields.filter((f) => f.name !== "name").map((f) => <div key={f.name}><dt><T>{f.label}</T></dt><dd className={f.type === "textarea" ? "whitespace-pre-wrap break-all text-left font-mono text-xs" : undefined}>{show(f, r.props[f.name])}</dd></div>)}</dl>
                {editable.length > 0 && <ActionForm key={JSON.stringify(r.props)} action={updateResource} hidden={{ kind, id: r.id }} submit="Save changes" fields={editable.map((f) => formField(f, data.services, r.props[f.name]))} />}
                <div className="flex flex-wrap items-start gap-3 border-t border-line pt-5">
                  {(kind === "schedules" || kind === "backup-policies") && <ActionForm action={runResource} hidden={{ id: r.id }} submit="Run now" confirm="Run this on the server now?" />}
                  <ActionForm key={r.status} action={toggleResource} hidden={{ id: r.id }} submit={r.status === "active" ? "Pause" : "Resume"} variant="ghost" />
                  {!spec.fields.some((f) => f.name === "name" && f.type !== "text") && <ActionForm action={cloneResource} hidden={{ id: r.id }} submit="Duplicate" variant="ghost" />}
                  {spec.secret && <ActionForm action={resetResourceSecret} hidden={{ id: r.id }} submit={spec.secret} variant="ghost" confirm="The current credential stops working." />}
                  <ActionForm action={deleteResource} hidden={{ id: r.id }} submit="Delete" variant="danger" confirm={`Delete ${r.name}? This cannot be undone.`} />
                </div>
              </div>
            </Drawer>,
          ],
        }))} />
      </Card>
    </>
  );
}
