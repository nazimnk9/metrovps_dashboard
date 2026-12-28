"use client";
import { useState } from "react";
import { button, Card, Status } from "@/components/ui";
import { Flag } from "@/components/ui/flag";
import { Select } from "@/components/ui/select";
import { Specs } from "@/components/ui/specs";
import { Taka } from "@/components/ui/taka";
import { COMMISSION, isPreorder, money, PLANS, priceFor, REGIONS } from "@/lib/catalog";

export function ResellerPricing() {
  const [region, setRegion] = useState("");
  const [processor, setProcessor] = useState("");
  const offers = [...PLANS]
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((plan) => REGIONS.map((r) => ({ plan, region: r })))
    .filter((o) => (!region || o.region === region) && (!processor || o.plan.processor === processor));
  return (
    <>
      <Card className="mb-4 flex animate-rise flex-wrap items-end gap-3">
        <div className="min-w-44 flex-1 text-sm font-semibold">
          <span className="mb-1.5 block">Region</span>
          <Select label="Region" icon="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" value={region} onChange={setRegion} options={[{ value: "", label: "All Regions" }, ...REGIONS.map((v) => ({ value: v, label: v }))]} />
        </div>
        <div className="min-w-44 flex-1 text-sm font-semibold">
          <span className="mb-1.5 block">Processor</span>
          <Select label="Processor" icon="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" value={processor} onChange={setProcessor} options={[{ value: "", label: "All Processors" }, ...["Intel", "AMD"].map((v) => ({ value: v, label: v }))]} />
        </div>
        <button type="button" onClick={() => { setRegion(""); setProcessor(""); }} className={button("ghost")}>Reset</button>
        <p className="ml-auto pb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-mut">{offers.length} offers</p>
      </Card>
      <div className="stagger grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4">
        {offers.map(({ plan, region: r }) => {
          const off = COMMISSION[plan.processor];
          return (
            <Card key={`${plan.id}-${r}`} className="spot hover:-translate-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold">{plan.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-mut"><Flag region={r} className="h-3 w-5" />{r} · {plan.processor}</p>
                </div>
                {isPreorder(r, plan.processor) && <Status value="pre-order" />}
              </div>
              <div className="brand-hero relative my-3 overflow-hidden rounded-2xl p-4 text-white">
                <span aria-hidden className="absolute inset-0 hero-grid opacity-60" />
                <div className="relative">
                  <p className="text-xs font-bold text-white/80">Your price / month</p>
                  <p className="flex flex-wrap items-center gap-x-2"><Taka value={priceFor(plan, "monthly") * (1 - off)} className="text-2xl" /><s className="text-sm text-white/70">{money(plan.monthly)}</s></p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 border-t border-white/20 pt-2 text-sm"><span className="text-white/80">Yearly</span><Taka value={priceFor(plan, "yearly") * (1 - off)} className="text-base" /><s className="text-sm text-white/70">{money(priceFor(plan, "yearly"))}</s></p>
                </div>
              </div>
              <Specs plan={plan} disk="SSD" />
              <p className="mt-3 rounded-2xl bg-ok/10 py-2 text-center font-bold text-ok ring-1 ring-inset ring-ok/20">Save <Taka value={plan.monthly * off} className="mx-1 text-base" /> / month</p>
            </Card>
          );
        })}
      </div>
    </>
  );
}
