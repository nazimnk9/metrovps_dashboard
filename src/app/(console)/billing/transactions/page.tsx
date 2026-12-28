import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Transactions" };

export default async function Page() {
  const { activity, invoices, ledger } = (await loadAccount()).data;
  const rows = [
    ...invoices.filter((i) => i.status === "paid").map((i) => ({ id: `p-${i.id}`, at: i.date, type: "debit" as const, what: `Invoice ${i.id} · ${i.service}`, amount: i.amount as number | null })),
    ...ledger.map((l) => ({ id: `l-${l.id}`, at: l.at, type: l.type, what: `B2B · ${l.description}`, amount: l.amount as number | null })),
    ...activity.filter((a) => a.action === "Funds added").map((a) => ({ id: `a-${a.id}`, at: a.at, type: "credit" as const, what: `Deposit · ${a.detail}`, amount: null })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHeader eyebrow="Billing" title="Transactions" note="Deposits, payments and B2B credit movements together.">
        <a href="/api/export/ledger" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>B2B ledger CSV</T></a>
      </PageHeader>
      <Card>
        <DataTable name="transactions" columns={["Date", "Description", "Type", "Amount"]} rows={rows.map((r) => ({
          key: r.id, tag: r.type, search: r.what, sort: [r.at, r.what, r.type, r.amount ?? ""],
          cells: [dateTime(r.at), r.what, <Status key="t" value={r.type} />, r.amount === null ? "—" : <Taka key="a" value={r.amount} className={r.type === "credit" ? "text-ok" : "text-bad"} />],
        }))} />
      </Card>
    </>
  );
}
