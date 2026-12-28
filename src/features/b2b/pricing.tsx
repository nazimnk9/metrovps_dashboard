"use client";
import { T } from "@/components/i18n";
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
      <Card className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-44 flex-1 text-sm font-medium">
          <span className="mb-1.5 block"><T>Region</T></span>
          <Select label="Region" icon="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" value={region} onChange={setRegion} options={[{ value: "", label: "All Regions" }, ...REGIONS.map((v) => ({ value: v, label: v }))]} />
        </div>
        <div className="min-w-44 flex-1 text-sm font-medium">
          <span className="mb-1.5 block"><T>Processor</T></span>
          <Select label="Processor" icon="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" value={processor} onChange={setProcessor} options={[{ value: "", label: "All Processors" }, ...["Intel", "AMD"].map((v) => ({ value: v, label: v }))]} />
        </div>
        <button type="button" onClick={() => { setRegion(""); setProcessor(""); }} className={button("ghost")}><T>Reset</T></button>
        <p className="ml-auto pb-2 text-xs text-mut">{offers.length} <T>offers</T></p>
      </Card>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4">
        {offers.map(({ plan, region: r }) => {
          const off = COMMISSION[plan.processor];
          return (
            <Card key={`${plan.id}-${r}`} className="spot">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">{plan.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-mut"><Flag region={r} className="h-3 w-5" />{r} · {plan.processor}</p>
                </div>
                {isPreorder(r, plan.processor) && <Status value="pre-order" />}
              </div>
              <div className="my-3 rounded-2xl bg-raise p-4">
                <p className="text-xs text-mut"><T>Your price / month</T></p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2"><Taka value={priceFor(plan, "monthly") * (1 - off)} className="text-2xl" /><s className="text-sm text-mut">{money(plan.monthly)}</s></p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 border-t border-line pt-2 text-sm"><span className="text-mut"><T>Yearly</T></span><Taka value={priceFor(plan, "yearly") * (1 - off)} className="text-sm" /><s className="text-sm text-mut">{money(priceFor(plan, "yearly"))}</s></p>
              </div>
              <Specs plan={plan} disk="SSD" />
              <p className="mt-3 rounded-lg bg-ok/5 py-2 text-center text-sm font-medium text-ok"><T>Save</T> <Taka value={plan.monthly * off} className="mx-1 text-sm" /> <T>/ month</T></p>
            </Card>
          );
        })}
      </div>
    </>
  );
}
