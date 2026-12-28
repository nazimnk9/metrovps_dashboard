import { Taka } from "@/components/ui/taka";
import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { addFunds, setAutoApply } from "@/features/billing/actions";
import { LIMITS, money } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Add Funds" };

export default async function Page() {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Billing" title="Add Funds" note="Top up your personal or B2B wallet to pay invoices instantly." />
      <BalanceCard solid className="mb-4 animate-rise" label="Current Account Balance" value={data.balance} />
      <div className="stagger grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold">Top up your balance</h2>
          <p className="mb-5 flex items-start gap-2.5 rounded-2xl border border-bad/25 bg-bad/5 p-3 text-sm font-semibold text-bad">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-bad/15 text-[11px] font-bold">!</span>
            Non-refundable: all deposits are final and cannot be withdrawn or refunded.
          </p>
          <ActionForm action={addFunds} submit="Add Funds" fields={[
            { name: "wallet", type: "radio", label: "Deposit To", wide: true, options: [{ value: "personal", label: "Personal", amount: data.balance }, { value: "b2b", label: "B2B", amount: data.b2bBalance }] },
            { name: "amount", quick: [500, 1000, 2000, 5000], type: "number", label: "Amount to Add (BDT)", value: String(LIMITS.minDeposit), wide: true, hint: `Minimum ${money(LIMITS.minDeposit)} · Maximum ${money(LIMITS.maxDeposit)}` },
          ]} />
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 text-base font-semibold">Deposit limits</h2>
            <dl className="rows mt-3 text-sm">
              <div><dt>Minimum deposit</dt><dd><Taka value={LIMITS.minDeposit} className="text-base text-accent" /></dd></div>
              <div><dt>Maximum deposit</dt><dd><Taka value={LIMITS.maxDeposit} className="text-base text-accent" /></dd></div>
              <div><dt>Maximum balance</dt><dd><Taka value={LIMITS.maxBalance} className="text-base text-accent" /></dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="text-base font-semibold">Auto apply credit</h2>
            <p className="mb-4 mt-1 text-sm text-mut">When enabled, your available credit is automatically applied to due invoices.</p>
            <ActionForm key={String(data.autoApplyCredit)} action={setAutoApply} submit="Save Setting" fields={[{ name: "enabled", type: "toggle", label: "Automatic invoice payments", checked: data.autoApplyCredit }]} />
          </Card>
        </div>
      </div>
    </>
  );
}
