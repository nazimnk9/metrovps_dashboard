import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { addFirewallRule, createFirewall, deleteFirewall, removeFirewallRule } from "@/features/platform/actions";
import { applyFirewallPreset, cloneFirewall } from "@/features/resources/actions";
import { FIREWALL_PRESETS } from "@/lib/presets";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Firewalls" };

export default async function Page() {
  const { firewalls, services } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Compute" title="Firewalls" note="Rule sets you can apply to any server from its Networking tab.">
        <Drawer label="Create firewall" icon={ICONS.plus}><ActionForm action={createFirewall} submit="Create" reset fields={[{ name: "name", label: "Name", placeholder: "web-servers", wide: true }]} /></Drawer>
      </PageHeader>
      {!firewalls.length && <Empty><T>No firewalls yet.</T></Empty>}
      <div className="space-y-5">
        {firewalls.map((fw) => {
          const used = services.filter((s) => s.firewallId === fw.id);
          return (
            <Card key={fw.id} title={fw.name} note={used.length ? `Applied to ${used.map((s) => s.hostname).join(", ")}` : "Not applied to any server"}
              actions={<>
                <Drawer label="Add rule" small icon={ICONS.plus} title={`Add rule to ${fw.name}`}>
                  <ActionForm action={addFirewallRule} hidden={{ id: fw.id }} submit="Add rule" reset fields={[
                    { name: "direction", type: "select", label: "Direction", options: [{ value: "in", label: "Inbound" }, { value: "out", label: "Outbound" }] },
                    { name: "protocol", type: "select", label: "Protocol", options: ["tcp", "udp", "icmp"] },
                    { name: "port", label: "Port", value: "443", hint: "any, 22, 80,443 or 1000-2000" },
                    { name: "action", type: "select", label: "Action", options: ["allow", "deny"] },
                    { name: "source", label: "Source / destination", value: "0.0.0.0/0", wide: true },
                  ]} />
                </Drawer>
                <Drawer label="Presets" small variant="ghost" title={`Add preset rules to ${fw.name}`}>
                  <ActionForm action={applyFirewallPreset} hidden={{ id: fw.id }} submit="Add rules" fields={[{ name: "preset", type: "select", label: "Preset", options: Object.keys(FIREWALL_PRESETS), wide: true }]} />
                </Drawer>
                <ActionForm action={cloneFirewall} hidden={{ id: fw.id }} submit="Duplicate" variant="ghost" small />
                <ActionForm action={deleteFirewall} hidden={{ id: fw.id }} submit="Delete" variant="danger" small confirm={`Delete ${fw.name}?`} />
              </>}>
              {fw.rules.length ? (
                <ul className="space-y-2">
                  {fw.rules.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-raise px-4 py-3 text-sm">
                      <Status value={r.action} />
                      <b className="w-20"><T>{r.direction === "in" ? "Inbound" : "Outbound"}</T></b>
                      <span className="font-mono text-xs uppercase">{r.protocol}</span>
                      <span className="font-mono text-xs"><T>port</T> {r.port}</span>
                      <span className="mr-auto break-all font-mono text-xs text-mut">{r.source}</span>
                      <ActionForm action={removeFirewallRule} hidden={{ id: fw.id, ruleId: r.id }} submit="Remove" variant="danger" small />
                    </li>
                  ))}
                </ul>
              ) : <Empty><T>No rules yet.</T></Empty>}
            </Card>
          );
        })}
      </div>
    </>
  );
}
