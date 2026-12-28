import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { button, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { Taka } from "@/components/ui/taka";
import { payInvoice } from "@/features/billing/actions";
import { PrintButton } from "@/features/billing/print-button";
import { date, dateTime, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export async function generateMetadata({ params }: PageProps<"/invoice/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `Invoice ${id}` };
}

export default async function Page({ params }: PageProps<"/invoice/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const { invoices, profile, balance } = await backend().getAccount(user.id);
  const invoice = invoices.find((i) => i.id === id);
  if (!invoice) notFound();

  const used = invoice.status === "paid";
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link href="/billing" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> Invoices</Link>
        <div className="flex items-center gap-2">
          <a href="/api/export/invoices" className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> Export CSV</a>
          <PrintButton />
        </div>
      </div>

      <article className="glass rounded-xl p-6 sm:p-9 print:border-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <Logo className="w-36" />
            <p className="mt-2 text-xs text-mut">Cloud infrastructure in Dhaka &amp; Singapore</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-mut">Invoice</p>
            <p className="mt-1 font-mono text-xl font-bold">{invoice.id}</p>
            <div className="mt-2 flex justify-end"><Status value={invoice.status} /></div>
          </div>
        </header>

        <dl className="grid gap-6 border-b border-line py-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-mut">Billed to</dt>
            <dd className="mt-1.5 text-sm leading-relaxed">
              <span className="block font-semibold">{profile.company || user.name}</span>
              <span className="block">{user.name}</span>
              <span className="block text-mut">{profile.billingEmail || user.email}</span>
              <span className="block text-mut">{profile.address}{profile.city ? `, ${profile.city}` : ""}{profile.country ? `, ${profile.country}` : ""}</span>
            </dd>
          </div>
          <div className="sm:text-right">
            <dt className="text-xs font-medium text-mut">Details</dt>
            <dd className="mt-1.5 space-y-0.5 text-sm">
              <span className="block"><span className="text-mut">Issued </span>{date(invoice.date)}</span>
              <span className="block"><span className="text-mut">Due </span>{date(invoice.due)}</span>
              <span className="block"><span className="text-mut">Wallet </span>{invoice.b2b ? "B2B credit" : "Personal wallet"}</span>
              <span className="block"><span className="text-mut">Account </span>{user.email}</span>
            </dd>
          </div>
        </dl>

        <table className="mt-2 w-full text-sm">
          <thead className="max-sm:hidden">
            <tr className="border-b border-line text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-mut">
              <th className="py-2.5 pr-3">Description</th>
              <th className="px-3 py-2.5 text-right">Qty</th>
              <th className="px-3 py-2.5 text-right">Unit price</th>
              <th className="py-2.5 pl-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="py-3.5 pr-3 max-sm:py-3.5">
                <b className="block font-medium">{invoice.service}</b>
                <span className="text-xs text-mut">Recurring hosting · one billing period</span>
                <span className="mt-1 block text-xs text-mut sm:hidden">Qty 1 × <Taka value={invoice.amount} className="text-xs text-fg" /></span>
              </td>
              <td className="px-3 py-3.5 text-right tabular-nums max-sm:hidden">1</td>
              <td className="px-3 py-3.5 text-right max-sm:hidden"><Taka value={invoice.amount} /></td>
              <td className="py-3.5 pl-3 text-right max-sm:hidden"><Taka value={invoice.amount} /></td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-4 pr-3 text-right text-sm text-mut">Total</td>
              <td className="pt-4 pl-3 text-right"><Taka value={invoice.amount} className="text-lg" /></td>
            </tr>
            {invoice.status === "unpaid" && (
              <tr>
                <td colSpan={3} className="pt-1 pr-3 text-right text-sm font-medium text-bad">Amount due</td>
                <td className="pt-1 pl-3 text-right"><Taka value={invoice.amount} className="text-base text-bad" /></td>
              </tr>
            )}
          </tfoot>
        </table>

        {invoice.status === "unpaid" ? (
          <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-raise p-4">
            <div>
              <p className="text-sm font-medium">Pay from your wallet</p>
              <p className="mt-0.5 text-xs text-mut">
                Balance <Taka value={balance} className="text-xs text-fg" /> · after paying <Taka value={Math.max(balance - invoice.amount, 0)} className="text-xs text-fg" />
              </p>
            </div>
            <ActionForm action={payInvoice} hidden={{ id: invoice.id }} submit="Pay invoice" confirm={`Pay ${money(invoice.amount)} for ${invoice.id} from your balance?`} />
          </div>
        ) : used ? (
          <p className="mt-6 flex items-center gap-2.5 rounded-lg border border-ok/25 bg-ok/5 p-4 text-sm font-medium text-ok"><Icon d={ICONS.check} className="size-4" /> Paid — this invoice is settled.</p>
        ) : (
          <p className="mt-6 rounded-lg border border-line bg-raise p-4 text-sm text-mut">This invoice was cancelled. No payment is due.</p>
        )}

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-xs text-mut">
          <p>Demo invoice from sample data · issued {dateTime(invoice.date)}</p>
          <p>Questions? Open a ticket in the console.</p>
        </footer>
      </article>
    </main>
  );
}
