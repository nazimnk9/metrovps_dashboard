import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { transferCredit } from "@/features/billing/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Transfer Credit" };

export default async function Page() {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="B2B" title="Transfer Credit" note="Move credit between your personal and B2B wallets instantly." />
      <div className="stagger mb-4 grid gap-4 sm:grid-cols-2">
        <BalanceCard solid label="Personal Account Balance" value={data.balance} />
        <BalanceCard label="B2B Account Balance" value={data.b2bBalance} />
      </div>
      <Card className="animate-rise max-w-3xl">
        <h2 className="mb-4 text-lg font-bold">New transfer</h2>
        <ActionForm action={transferCredit} submit="Transfer Credit" reset fields={[
          { name: "from", type: "radio", label: "Transfer Direction", wide: true, options: [{ value: "personal", label: "Personal → B2B" }, { value: "b2b", label: "B2B → Personal" }] },
          { name: "amount", quick: [100, 500, 1000], type: "number", label: "Amount to Transfer (BDT)", placeholder: "Enter amount", wide: true, hint: "Any positive amount up to the source wallet's available balance." },
        ]} />
      </Card>
    </>
  );
}
