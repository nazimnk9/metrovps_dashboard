import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader } from "@/components/ui";
import { ResellerPricing } from "@/features/b2b/pricing";
import { COMMISSION } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B Dashboard" };

export default async function Page() {
  const user = await requireUser();
  const data = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="B2B" title="B2B Dashboard" note="Reseller pricing, commission and credit at a glance." />
      <Card className="mb-4 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-xl font-semibold tracking-tight">Resell MetroVPS at partner rates</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mut">
            Your commission rate is <b className="font-semibold text-fg">{COMMISSION.Intel * 100}%</b> on Intel and <b className="font-semibold text-fg">{COMMISSION.AMD * 100}%</b> on AMD. Prices below reflect your reseller cost.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/b2b/api" className={button("ghost")}>API Settings</Link>
            <Link href="/b2b/ledger" className={button("ghost")}>Ledger</Link>
            <Link href="/b2b/transfer" className={button("ghost")}>Transfer Credit</Link>
          </div>
        </div>
        <div className="w-full rounded-lg border border-line bg-raise px-5 py-4 sm:w-auto sm:min-w-56">
          <p className="text-xs text-mut">B2B balance</p>
          <Taka value={data.b2bBalance} className="mt-1 text-2xl" />
          <p className="mt-1.5 text-xs text-mut">Commission: {COMMISSION.Intel * 100}% Intel · {COMMISSION.AMD * 100}% AMD</p>
        </div>
      </Card>
      <ResellerPricing />
    </>
  );
}
