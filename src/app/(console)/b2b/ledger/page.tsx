import { Taka } from "@/components/ui/taka";
import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { DataTable } from "@/components/ui/data-table";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B Ledger" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { data } = await account();
  return (
    <>
      <PageHeader title="B2B Ledger" note="Your B2B balance and transaction history."><Link href="/b2b" className={button("ghost")}>← Back to B2B Dashboard</Link></PageHeader>
      <BalanceCard solid className="mb-4" label="B2B Balance" value={data.b2bBalance} />
      <Card>
        <h2 className="mb-3 text-base font-bold">Transaction History</h2>
        <DataTable columns={["Date", "Type", "Amount", "Balance After", "Reference", "Description"]} rows={data.ledger.map((l) => ({
          key: l.id, search: `${l.reference} ${l.description} ${l.type}`, sort: [l.at, l.type, l.amount, l.balance, l.reference, l.description],
          cells: [dateTime(l.at), <Status key="s" value={l.type} />, <Taka key="a" value={l.amount} className={`text-base ${l.type === "credit" ? "text-ok" : "text-bad"}`} />, <Taka key="b" value={l.balance} className="text-base" />, l.reference, l.description],
        }))} />
      </Card>
    </>
  );
}
