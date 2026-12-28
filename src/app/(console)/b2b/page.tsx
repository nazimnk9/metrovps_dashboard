import { Taka } from "@/components/ui/taka";
import type { Metadata } from "next";
import Link from "next/link";
import { button, PageHeader } from "@/components/ui";
import { ResellerPricing } from "@/features/b2b/pricing";
import { COMMISSION } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "B2B Dashboard" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { data } = await account();
  return (
    <>
      <PageHeader title="B2B Dashboard" />
      <section className="brand-hero mb-4 animate-rise rounded-3xl p-6 text-white">
        <h2 className="text-xl font-bold">B2B Reseller Dashboard</h2>
        <p className="mt-1 text-sm text-white/85">Your commission rate is <b>{COMMISSION.Intel * 100}%</b> on Intel and <b>{COMMISSION.AMD * 100}%</b> on AMD. Prices below reflect your reseller cost.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link href="/b2b/api" className={button("ghost")}><span className="text-fg">API Settings</span></Link>
          <Link href="/b2b/ledger" className={button("ghost")}><span className="text-fg">Ledger</span></Link>
          <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold">B2B Balance <Taka value={data.b2bBalance} className="ml-1 text-base" /></span>
        </div>
      </section>
      <ResellerPricing />
    </>
  );
}
