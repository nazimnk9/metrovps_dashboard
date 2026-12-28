import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import { Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { payInvoice } from "@/features/billing/actions";
import { date, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Invoices" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { invoices, balance } = (await account()).data;
  return (
    <>
      <PageHeader title="Invoices" note="Your account balance is shown on the right."><Taka value={balance} className="text-2xl text-accent" /></PageHeader>
      <Card>
        <DataTable columns={["Invoice ID", "Service", "Invoice Date", "Due Date", "Amount", "Due", "Status"]} rows={invoices.map((i) => ({
          key: i.id, search: `${i.id} ${i.service} ${i.status}`, sort: [i.id, i.service, i.date, i.due, i.amount, i.status === "unpaid" ? i.amount : 0, i.status],
          cells: [
            <span key="id" className="whitespace-nowrap font-bold">{i.id}{i.b2b && <span className="ml-2 rounded bg-accent/10 px-1.5 py-0.5 text-xs text-accent">B2B</span>}</span>,
            i.service, date(i.date), date(i.due), <Taka key="a" value={i.amount} className="text-base" />, <Taka key="d" value={i.status === "unpaid" ? i.amount : 0} className={`text-base ${i.status === "unpaid" ? "text-bad" : "text-mut"}`} />,
            <span key="s" className="flex flex-wrap items-center gap-2 @max-3xl:justify-end"><Status value={i.status} />{i.status === "unpaid" && <ActionForm action={payInvoice} hidden={{ id: i.id }} submit="Pay" small confirm={`Pay ${money(i.amount)} for ${i.id} from your balance?`} />}</span>,
          ],
        }))} />
      </Card>
    </>
  );
}
