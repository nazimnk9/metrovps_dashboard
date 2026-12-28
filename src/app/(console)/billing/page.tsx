import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, cx, PageHeader, Status } from "@/components/ui";
import { StatTile } from "@/components/ui/card-parts";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable } from "@/components/ui/data-table";
import { Icon, ICONS } from "@/components/ui/icon";
import { payInvoice } from "@/features/billing/actions";
import { date, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Invoices" };

export default async function Page() {
  const user = await requireUser();
  const { invoices, balance } = await backend().getAccount(user.id);
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  const outstanding = unpaid.reduce((n, i) => n + i.amount, 0);
  const paid30 = invoices.filter((i) => i.status === "paid" && Date.now() - new Date(i.date).getTime() < 30 * 86_400_000).reduce((n, i) => n + i.amount, 0);

  return (
    <>
      <PageHeader eyebrow="Billing" title="Invoices" note="Every charge on your account, newest first. Open an invoice to print or save it as a PDF.">
        <a href="/api/export/invoices" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> Export CSV</a>
        <Link href="/billing/add-funds" className={button()}><Icon d={ICONS.plus} className="size-4" /> Add Funds</Link>
      </PageHeader>

      <div className="stagger mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Account balance" value={<Taka value={balance} className="text-2xl text-accent" />} icon={ICONS.wallet} />
        <StatTile label="Outstanding" value={<Taka value={outstanding} className={cx("text-2xl", outstanding ? "text-bad" : "text-ok")} />} icon={ICONS.file} tone={outstanding ? "bg-bad/12 text-bad" : "bg-ok/12 text-ok"} />
        <StatTile label="Paid last 30 days" value={<Taka value={paid30} className="text-2xl" />} icon={ICONS.card} tone="bg-ok/12 text-ok" />
        <StatTile label="Total invoices" value={invoices.length} icon={ICONS.history} tone="bg-sky/15 text-accent" />
      </div>

      <Card className="animate-rise">
        <DataTable columns={["Invoice ID", "Service", "Invoice Date", "Due Date", "Amount", "Due", "Status"]} rows={invoices.map((i) => ({
          key: i.id, search: `${i.id} ${i.service} ${i.status}`, sort: [i.id, i.service, i.date, i.due, i.amount, i.status === "unpaid" ? i.amount : 0, i.status],
          cells: [
            <span key="id" className="whitespace-nowrap font-mono font-bold"><Link href={`/invoice/${i.id}`} className="text-accent hover:underline">{i.id}</Link>{i.b2b && <span className="ml-2 rounded-md bg-accent/10 px-1.5 py-0.5 font-sans text-[11px] font-bold text-accent ring-1 ring-accent/20">B2B</span>}</span>,
            i.service, date(i.date), date(i.due), <Taka key="a" value={i.amount} className="text-base" />, <Taka key="d" value={i.status === "unpaid" ? i.amount : 0} className={`text-base ${i.status === "unpaid" ? "text-bad" : "text-mut"}`} />,
            <span key="s" className="flex flex-wrap items-center gap-2 @max-3xl:justify-end"><Status value={i.status} />{i.status === "unpaid" && <ActionForm action={payInvoice} hidden={{ id: i.id }} submit="Pay" small confirm={`Pay ${money(i.amount)} for ${i.id} from your balance?`} />}</span>,
          ],
        }))} />
      </Card>
    </>
  );
}
