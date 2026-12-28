import { BalanceCard } from "@/components/ui/card-parts";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { transferCredit } from "@/features/billing/actions";

import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Transfer Credit" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { data } = await account();
  return (
    <>
      <PageHeader title="Transfer Credit" note="Move credit between your wallets." />
      <div className="stagger mb-4 grid gap-4 sm:grid-cols-2">
        <BalanceCard solid label="Personal Account Balance" value={data.balance} />
        <BalanceCard label="B2B Account Balance" value={data.b2bBalance} />
      </div>
      <Card>
        <ActionForm action={transferCredit} submit="Transfer Credit" reset fields={[
          { name: "from", type: "radio", label: "Transfer Direction", wide: true, options: [{ value: "personal", label: "Personal → B2B" }, { value: "b2b", label: "B2B → Personal" }] },
          { name: "amount", quick: [100, 500, 1000], type: "number", label: "Amount to Transfer (BDT)", placeholder: "Enter amount", wide: true, hint: "Any positive amount up to the source wallet's available balance." },
        ]} />
      </Card>
    </>
  );
}
