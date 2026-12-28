import { T } from "@/components/i18n";
import { Taka } from "@/components/ui/taka";
import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { redeemVoucher } from "@/features/resources/actions";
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
      <div className="grid items-start gap-5 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="space-y-5">
          <BalanceCard solid label="Current account balance" value={data.balance} />
          <Card title="Deposit limits">
            <dl className="rows text-sm">
              <div><dt><T>Minimum deposit</T></dt><dd><Taka value={LIMITS.minDeposit} /></dd></div>
              <div><dt><T>Maximum deposit</T></dt><dd><Taka value={LIMITS.maxDeposit} /></dd></div>
              <div><dt><T>Maximum balance</T></dt><dd><Taka value={LIMITS.maxBalance} /></dd></div>
            </dl>
          </Card>
          <Card title="Redeem a voucher" note="Demo code: DEMO500">
            <ActionForm action={redeemVoucher} submit="Redeem" reset fields={[{ name: "code", label: "Voucher code", wide: true }]} />
          </Card>
          <Card title="Auto apply credit" note="Pay due invoices from your credit automatically">
            <ActionForm key={String(data.autoApplyCredit)} action={setAutoApply} submit="Save setting" fields={[{ name: "enabled", type: "toggle", label: "Automatic invoice payments", checked: data.autoApplyCredit }]} />
          </Card>
        </div>
        <Card title="Top up your balance" note="Deposits are final and cannot be withdrawn or refunded.">
          <ActionForm action={addFunds} submit="Add funds" fields={[
            { name: "wallet", type: "radio", label: "Deposit to", wide: true, options: [{ value: "personal", label: "Personal", amount: data.balance }, { value: "b2b", label: "B2B", amount: data.b2bBalance }] },
            { name: "amount", quick: [500, 1000, 2000, 5000], type: "number", label: "Amount (BDT)", value: String(LIMITS.minDeposit), wide: true, hint: `Minimum ${money(LIMITS.minDeposit)} · Maximum ${money(LIMITS.maxDeposit)}` },
          ]} />
        </Card>
      </div>
    </>
  );
}
