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
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Card className="animate-rise">
          <h2 className="mb-4 text-base font-semibold">New transfer</h2>
          <ActionForm action={transferCredit} submit="Transfer Credit" reset fields={[
            { name: "from", type: "radio", label: "Transfer Direction", wide: true, options: [{ value: "personal", label: "Personal → B2B" }, { value: "b2b", label: "B2B → Personal" }] },
            { name: "amount", quick: [100, 500, 1000], type: "number", label: "Amount to Transfer (BDT)", placeholder: "Enter amount", wide: true, hint: "Any positive amount up to the source wallet's available balance." },
          ]} />
        </Card>
        <div className="stagger order-first space-y-3 xl:order-none">
          <BalanceCard solid label="Personal Account Balance" value={data.balance} />
          <BalanceCard label="B2B Account Balance" value={data.b2bBalance} />
          <p className="rounded-lg border border-line bg-raise px-4 py-3 text-xs leading-relaxed text-mut">Transfers are instant and free. The amount cannot exceed the available balance of the source wallet.</p>
        </div>
      </div>
    </>
  );
}
