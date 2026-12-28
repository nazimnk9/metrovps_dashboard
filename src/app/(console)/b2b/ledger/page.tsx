import { T } from "@/components/i18n";
import { Taka } from "@/components/ui/taka";
import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B Ledger" };

export default async function Page() {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="B2B" title="B2B Ledger" note="Your B2B balance and transaction history.">
        <a href="/api/export/ledger" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Export CSV</T></a>
        <Link href="/b2b" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> <T>Back to B2B Dashboard</T></Link>
      </PageHeader>
      <BalanceCard solid className="mb-4 animate-rise" label="B2B Balance" value={data.b2bBalance} />
      <Card title="Transaction history">
        <DataTable name="b2b-ledger" columns={["Date", "Type", "Amount", "Balance After", "Reference", "Description"]} rows={data.ledger.map((l) => ({
          key: l.id, tag: l.type, search: `${l.reference} ${l.description} ${l.type}`, sort: [l.at, l.type, l.amount, l.balance, l.reference, l.description],
          cells: [dateTime(l.at), <Status key="s" value={l.type} />, <Taka key="a" value={l.amount} className={`text-base ${l.type === "credit" ? "text-ok" : "text-bad"}`} />, <Taka key="b" value={l.balance} className="text-base" />, <span key="r" className="font-mono text-xs">{l.reference}</span>, l.description],
        }))} />
      </Card>
    </>
  );
}
