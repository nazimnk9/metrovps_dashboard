import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Stats } from "@/components/ui/card-parts";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { payInvoice } from "@/features/billing/actions";
import { payAllInvoices } from "@/features/platform/actions";
import { date, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Invoices" };

export default async function Page() {
  const { invoices, balance } = (await loadAccount()).data;
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  const outstanding = unpaid.reduce((n, i) => n + i.amount, 0);
  return (
    <>
      <PageHeader eyebrow="Billing" title="Invoices" note="Open an invoice to print it or save it as a PDF.">
        <a href="/api/export/invoices" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Export CSV</T></a>
        <Link href="/billing/add-funds" className={button()}><Icon d={ICONS.plus} className="size-4" /> <T>Add funds</T></Link>
        {unpaid.length > 0 && <ActionForm action={payAllInvoices} submit="Pay all" confirm={`Pay ${money(outstanding)} of unpaid invoices from your balance?`} />}
      </PageHeader>
      <Stats items={[
        { label: "Wallet balance", value: <Taka value={balance} />, icon: ICONS.wallet },
        { label: "Outstanding", value: <Taka value={outstanding} />, icon: ICONS.file, tone: outstanding ? "bg-bad/12 text-bad" : "bg-ok/12 text-ok" },
        { label: "Paid in total", value: <Taka value={invoices.filter((i) => i.status === "paid").reduce((n, i) => n + i.amount, 0)} />, icon: ICONS.check, tone: "bg-ok/12 text-ok" },
        { label: "Invoices", value: invoices.length, icon: ICONS.history },
      ]} />
      <Card>
        <DataTable name="invoices" columns={["Invoice", "Service", "Issued", "Due", "Amount", "Status"]} rows={invoices.map((i) => ({
          key: i.id, tag: i.status, search: `${i.id} ${i.service} ${i.status}`, sort: [i.id, i.service, i.date, i.due, i.amount, i.status],
          details: [["Billed to", i.b2b ? "B2B" : "Personal"], ["Invoice", <Link key="l" href={`/invoice/${i.id}`} className="font-bold text-accent hover:underline">Print / Save PDF</Link>]],
          cells: [
            <Link key="id" href={`/invoice/${i.id}`} className="font-mono font-bold text-accent hover:underline">{i.id}{i.b2b && <span className="ml-2 rounded-full bg-accent/12 px-2 py-0.5 font-sans text-[10px]">B2B</span>}</Link>,
            i.service, date(i.date), date(i.due), <Taka key="a" value={i.amount} className="text-base" />,
            <span key="s" className="flex flex-wrap items-center gap-2"><Status value={i.status} />{i.status === "unpaid" && <ActionForm action={payInvoice} hidden={{ id: i.id }} submit="Pay" small confirm={`Pay ${money(i.amount)} for ${i.id}?`} />}</span>,
          ],
        }))} />
      </Card>
    </>
  );
}
