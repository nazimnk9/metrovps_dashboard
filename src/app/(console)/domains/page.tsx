import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Icon, ICONS } from "@/components/ui/icon";
import { renewDomain, setDomainAutoRenew, setNameservers } from "@/features/platform/actions";
import { requestEppCode, setDomainFlag } from "@/features/resources/actions";
import { date, DOMAIN_PRICE, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "My Domains" };

export default async function Page() {
  const { domains } = (await loadAccount()).data;
  const active = domains.filter((d) => d.status === "active").length;
  return (
    <>
      <PageHeader eyebrow="Domains" title="My domains" note="Renew, set nameservers and control auto-renewal.">
        <a href="/api/export/domains" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Export CSV</T></a>
        <Link href="/domains/register" className={button()}><Icon d={ICONS.plus} className="size-4" /> <T>Register domain</T></Link>
      </PageHeader>
      <Stats items={[
        { label: "Domains", value: domains.length, icon: ICONS.globe },
        { label: "Active", value: active, icon: ICONS.shieldCheck, tone: "bg-ok/12 text-ok" },
        { label: "Pending", value: domains.length - active, icon: ICONS.clock, tone: "bg-warn/12 text-warn" },
        { label: "Auto-renew on", value: domains.filter((d) => d.autoRenew).length, icon: ICONS.refresh },
      ]} />
      <Card>
        <DataTable name="domains" columns={["Domain", "Registered", "Next due", "Auto-renew", "Status", "Actions"]} rows={domains.map((d) => ({
          key: d.name, tag: d.status, search: d.name, sort: [d.name, d.registered, d.nextDue, d.autoRenew ? "on" : "off", d.status, ""],
          details: [["Nameservers", d.nameservers?.join(", ") || "—"], ["Lock transfer", d.locked ? "On" : "Off"], ["WHOIS privacy", d.privacy ? "On" : "Off"], ["Yearly", money(DOMAIN_PRICE)]],
          cells: [
            <b key="n" className="font-mono">{d.name}</b>, date(d.registered), date(d.nextDue),
            <ActionForm key={`a${d.autoRenew}`} action={setDomainAutoRenew} hidden={{ name: d.name, on: String(!d.autoRenew) }} submit={d.autoRenew ? "On" : "Off"} variant={d.autoRenew ? "primary" : "ghost"} small />,
            <Status key="s" value={d.status} />,
            <Drawer key="m" label="Manage" small variant="ghost" title={d.name} keepOpen>
              <div className="space-y-8">
                <ActionForm action={setNameservers} hidden={{ name: d.name }} submit="Save nameservers" fields={[{ name: "ns1", label: "Nameserver 1", value: d.nameservers?.[0] ?? "ns1.metrovps.com", wide: true }, { name: "ns2", label: "Nameserver 2", value: d.nameservers?.[1] ?? "ns2.metrovps.com", wide: true }]} />
                <ActionForm action={renewDomain} hidden={{ name: d.name }} submit="Renew for 1 year" confirm={`Pay ${money(DOMAIN_PRICE)} from your wallet to renew ${d.name}?`} />
                <div className="flex flex-wrap items-start gap-3 border-t border-line pt-5">
                  <ActionForm key={`l${d.locked}`} action={setDomainFlag} hidden={{ name: d.name, flag: "locked", on: String(!d.locked) }} submit={d.locked ? "Unlock transfer" : "Lock transfer"} variant="ghost" />
                  <ActionForm key={`p${d.privacy}`} action={setDomainFlag} hidden={{ name: d.name, flag: "privacy", on: String(!d.privacy) }} submit={d.privacy ? "Turn privacy off" : "Turn on WHOIS privacy"} variant="ghost" />
                  <ActionForm action={requestEppCode} hidden={{ name: d.name }} submit="Get transfer code" variant="ghost" />
                </div>
                <Link href="/dns" className="block text-sm font-bold text-accent hover:underline"><T>Manage DNS records →</T></Link>
              </div>
            </Drawer>,
          ],
        }))} />
      </Card>
    </>
  );
}
