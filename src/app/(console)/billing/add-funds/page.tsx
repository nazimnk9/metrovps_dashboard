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

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { data } = await account();
  return (
    <>
      <PageHeader title="Add Funds" />
      <BalanceCard solid className="mb-4" label="Current Account Balance" value={data.balance} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Top up your balance</h2>
          <p className="mb-4 rounded-2xl bg-bad/10 p-3 text-sm font-semibold text-bad">Non-refundable: all deposits are final and cannot be withdrawn or refunded.</p>
          <ActionForm action={addFunds} submit="Add Funds" fields={[
            { name: "wallet", type: "radio", label: "Deposit To", wide: true, options: [{ value: "personal", label: "Personal", amount: data.balance }, { value: "b2b", label: "B2B", amount: data.b2bBalance }] },
            { name: "amount", quick: [500, 1000, 2000, 5000], type: "number", label: "Amount to Add (BDT)", value: String(LIMITS.minDeposit), wide: true, hint: `Minimum ${money(LIMITS.minDeposit)} · Maximum ${money(LIMITS.maxDeposit)}` },
          ]} />
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Deposit Limits</h2>
            <dl className="rows mt-3 text-sm">
              <div><dt>Minimum Deposit</dt><dd><Taka value={LIMITS.minDeposit} className="text-base text-accent" /></dd></div>
              <div><dt>Maximum Deposit</dt><dd><Taka value={LIMITS.maxDeposit} className="text-base text-accent" /></dd></div>
              <div><dt>Maximum Balance</dt><dd><Taka value={LIMITS.maxBalance} className="text-base text-accent" /></dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="text-lg font-bold">Auto Apply Credit</h2>
            <p className="mb-4 text-sm text-mut">When enabled, your available credit is automatically applied to due invoices.</p>
            <ActionForm key={String(data.autoApplyCredit)} action={setAutoApply} submit="Save Setting" fields={[{ name: "enabled", type: "toggle", label: "Automatic invoice payments", checked: data.autoApplyCredit }]} />
          </Card>
        </div>
      </div>
    </>
  );
}
