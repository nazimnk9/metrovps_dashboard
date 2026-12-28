import { T } from "@/components/i18n";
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
      <Card className="mb-6 flex flex-wrap items-center justify-between gap-6 bg-accent! text-white">
        <div className="max-w-xl">
          <h2 className="text-xl font-semibold tracking-tight"><T>Resell MetroVPS at partner rates</T></h2>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">
            <T>Your commission rate is</T> <b>{COMMISSION.Intel * 100}%</b> <T>on Intel and</T> <b>{COMMISSION.AMD * 100}%</b> <T>on AMD. Prices below reflect your reseller cost.</T>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/b2b/api" className={button("ghost")}><T>API Settings</T></Link>
            <Link href="/b2b/ledger" className={button("ghost")}><T>Ledger</T></Link>
            <Link href="/b2b/transfer" className={button("ghost")}><T>Transfer Credit</T></Link>
          </div>
        </div>
        <div className="w-full rounded-2xl bg-panel px-6 py-5 text-fg sm:w-auto sm:min-w-56">
          <p className="text-xs text-mut"><T>B2B balance</T></p>
          <Taka value={data.b2bBalance} className="mt-1 text-2xl" />
          <p className="mt-1.5 text-xs text-mut"><T>Commission:</T> {COMMISSION.Intel * 100}<T>% Intel ·</T> {COMMISSION.AMD * 100}<T>% AMD</T></p>
        </div>
      </Card>
      <ResellerPricing />
    </>
  );
}
