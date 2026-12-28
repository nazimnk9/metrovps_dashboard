import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { Hub } from "@/features/dashboard/hub";
import { Inventory } from "@/features/dashboard/inventory";
import { countsFor } from "@/lib/counts";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "All Services" };

export default async function Page() {
  const { data } = await loadAccount();
  return (
    <>
      <PageHeader eyebrow="Home" title="All services" note="Everything you own and everything you can do, in one place." />
      <div className="mb-6"><Hub counts={countsFor(data)} pins={data.pins} /></div>
      <Inventory data={data} />
    </>
  );
}
