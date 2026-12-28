import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, cx, PageHeader } from "@/components/ui";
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
      <section className="brand-hero relative mb-4 animate-rise overflow-hidden rounded-[1.7rem] p-6 text-white sm:p-8">
        <span aria-hidden className="absolute inset-0 hero-grid opacity-60" />
        <span aria-hidden className="absolute -right-16 -top-24 size-72 rounded-full border-[30px] border-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="hud text-[11px] font-semibold text-brand-sky">Reseller program</p>
            <h2 className="mt-2 text-balance text-2xl font-extrabold sm:text-3xl">Resell MetroVPS at partner rates</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Your commission rate is <b className="text-white">{COMMISSION.Intel * 100}%</b> on Intel and <b className="text-white">{COMMISSION.AMD * 100}%</b> on AMD. Prices below reflect your reseller cost.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/b2b/api" className={cx(button("ghost"), "h-10")}>API Settings</Link>
              <Link href="/b2b/ledger" className={cx(button("ghost"), "h-10")}>Ledger</Link>
              <Link href="/b2b/transfer" className={cx(button("ghost"), "h-10")}>Transfer Credit</Link>
            </div>
          </div>
          <div className="w-full rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur sm:w-auto">
            <p className="text-xs font-bold text-white/75">B2B Balance</p>
            <Taka value={data.b2bBalance} className="mt-1 text-3xl" />
            <p className="mt-1.5 text-xs text-white/65">Commission: {COMMISSION.Intel * 100}% Intel · {COMMISSION.AMD * 100}% AMD</p>
          </div>
        </div>
      </section>
      <ResellerPricing />
    </>
  );
}
