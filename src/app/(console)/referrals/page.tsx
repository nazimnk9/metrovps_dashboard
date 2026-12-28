import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { Stats } from "@/components/ui/card-parts";
import { CopyButton } from "@/components/ui/copy-button";
import { ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Refer & Earn" };

export default async function Page() {
  const { user } = await loadAccount();
  const link = `https://metrovps.com/?ref=${user.id}`;
  return (
    <>
      <PageHeader eyebrow="Billing" title="Refer and earn" note="Share your link and earn wallet credit. The programme figures below are sample data." />
      <Stats items={[
        { label: "Sign-ups", value: 0, icon: ICONS.user },
        { label: "Paying customers", value: 0, icon: ICONS.check, tone: "bg-ok/12 text-ok" },
        { label: "Earned", value: <Taka value={0} />, icon: ICONS.wallet },
        { label: "Commission", value: "10%", icon: ICONS.sparkles, tone: "bg-warn/12 text-warn" },
      ]} />
      <Card title="Your referral link">
        <div className="flex flex-wrap gap-2"><input readOnly value={link} aria-label="Referral link" className="field min-w-0 flex-1 font-mono" /><CopyButton value={link} /></div>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {["Share your link", "Your friend orders a server", "Credit lands in your wallet"].map((step, i) => (
            <li key={step} className="rounded-2xl bg-raise p-5"><span className="grid size-9 place-items-center rounded-full bg-accent font-bold text-accent-fg">{i + 1}</span><p className="mt-3 font-bold">{step}</p></li>
          ))}
        </ol>
      </Card>
    </>
  );
}
