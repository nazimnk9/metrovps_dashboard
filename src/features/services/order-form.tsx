"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { button, Card, cx } from "@/components/ui";
import { Flag } from "@/components/ui/flag";
import { Notice, Submit } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Specs } from "@/components/ui/specs";
import { Taka } from "@/components/ui/taka";
import { APPLICATIONS, isPreorder, PLANS, priceFor, REGIONS, SYSTEMS } from "@/lib/catalog";
import type { Cycle, Processor, Region, SshKey } from "@/lib/types";
import { deploy } from "./actions";

const PER: Record<Cycle, string> = { hourly: "/hr", monthly: "/mo", yearly: "/yr" };
const tile = "cursor-pointer rounded-2xl border-2 border-line bg-panel/60 p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-accent/60";
const on = "border-accent! bg-accent/10!";

function Step({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-8 place-items-center rounded-xl bg-linear-to-br from-brand to-brand-sky text-sm font-bold text-white">{n}</span>
        <h2 className="mr-auto text-lg font-bold">{title}</h2>
        {note && <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">{note}</span>}
      </div>
      {children}
    </Card>
  );
}

function Segment<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-panel p-1">
      {options.map((o) => (
        <button type="button" key={o} aria-pressed={value === o} onClick={() => onChange(o)}
          className={cx("rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition", value === o ? "bg-accent text-white" : "text-mut")}>{o}</button>
      ))}
    </div>
  );
}

export function OrderForm({ sshKeys, hostname: suggested }: { sshKeys: SshKey[]; hostname: string }) {
  const [state, action] = useActionState(deploy, {});
  const [region, setRegion] = useState<Region>("Bangladesh");
  const [processor, setProcessor] = useState<Processor>("Intel");
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [planId, setPlan] = useState("");
  const [tab, setTab] = useState<"Operating System" | "Applications">("Operating System");
  const [image, setImage] = useState("AlmaLinux 8 Minimal");
  const [hostname, setHostname] = useState(suggested);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [sshKey, setSshKey] = useState("");
  const plan = PLANS.find((p) => p.id === planId && p.processor === processor);
  const subtotal = plan ? priceFor(plan, cycle) : 0;
  const discount = applied === "DEMO10" ? subtotal * 0.1 : 0;
  const error = (k: string) => state.errors?.[k] && <p role="alert" className="mt-1 text-xs text-bad">{state.errors[k]![0]}</p>;

  return (
    <form action={action} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]" noValidate>
      {Object.entries({ region, planId: plan?.id ?? "", cycle, os: image, hostname, coupon: applied, sshKeyId: sshKey }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="stagger space-y-4">
        <Step n={1} title="Region" note={region}>
          <div className="flex flex-wrap gap-3">
            {REGIONS.map((r) => (
              <button type="button" key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={cx(tile, "flex items-center gap-3", region === r && on)}>
                <Flag region={r} /> <span className="font-bold">{r}</span>
              </button>
            ))}
          </div>
        </Step>
        <Step n={2} title="Select Plan">
          <div className="mb-4 flex flex-wrap gap-3">
            <Segment value={processor} options={["Intel", "AMD"]} onChange={setProcessor} />
            <Segment value={cycle} options={["hourly", "monthly", "yearly"]} onChange={setCycle} />
          </div>
          <div className="space-y-2">
            {PLANS.filter((p) => p.processor === processor).map((p) => (
              <button type="button" key={p.id} aria-pressed={plan?.id === p.id} onClick={() => setPlan(p.id)} className={cx(tile, "flex w-full flex-wrap items-center gap-3", plan?.id === p.id && on)}>
                <span className="mr-auto">
                  <span className="font-bold">{p.name}</span>
                  {p.popular && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-xs font-bold uppercase text-white">Popular</span>}
                  {isPreorder(region, processor) && <span className="ml-2 rounded-full bg-warn/15 px-2 py-0.5 text-xs font-bold uppercase text-warn">Pre-order</span>}
                  <Specs plan={p} disk="NVMe" inline />
                </span>
                <span className="text-2xl text-accent"><Taka value={priceFor(p, cycle)} /><span className="text-xs text-mut">{PER[cycle]}</span></span>
              </button>
            ))}
          </div>
          {error("planId")}
        </Step>
        <Step n={3} title="Operating System / Application" note={image}>
          <div className="mb-4"><Segment value={tab} options={["Operating System", "Applications"]} onChange={setTab} /></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {tab === "Operating System"
              ? SYSTEMS.map((s) => {
                  const picked = s.versions.find((v) => image === `${s.name} ${v}`);
                  return (
                    <div key={s.name} className={cx(tile, "p-3 text-center", picked && on)}>
                      <button type="button" onClick={() => setImage(`${s.name} ${s.versions[0]}`)} className="block w-full">
                        <span className="mx-auto mb-1 grid size-9 place-items-center rounded-full bg-accent/10 font-extrabold text-accent">{s.name[0]}</span>
                        <span className="text-sm font-bold">{s.name}</span>
                      </button>
                      <div className="mt-2"><Select small label={`${s.name} version`} value={picked ?? s.versions[0]} options={s.versions} onChange={(v) => setImage(`${s.name} ${v}`)} /></div>
                    </div>
                  );
                })
              : APPLICATIONS.map((a) => <button type="button" key={a} aria-pressed={image === a} onClick={() => setImage(a)} className={cx(tile, "text-center text-sm font-bold", image === a && on)}>{a}</button>)}
          </div>
          {error("os")}
        </Step>
        <Step n={4} title="Server Details">
          <label className="block text-sm font-semibold">Server hostname
            <span className="mt-1.5 block font-normal"><Input name="hostnameText" value={hostname} onChange={(e) => setHostname(e.target.value)} /></span>
          </label>
          {error("hostname")}
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1 text-sm font-semibold">
              <span className="mb-1.5 block">SSH key to install (optional)</span>
              <Select label="SSH key to install" icon="M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L4 20M7 17l2 2" value={sshKey} onChange={setSshKey} options={[{ value: "", label: "None" }, ...sshKeys.map((k) => ({ value: k.id, label: k.name }))]} />
            </div>
            <Link href="/security/ssh-keys" className={button("ghost")}>Manage SSH keys</Link>
          </div>
        </Step>
      </div>
      <Card className="xl:sticky xl:top-0">
        <h2 className="mb-3 text-lg font-bold">Deployment Summary</h2>
        <dl className="rows text-sm">
          <div><dt>Region</dt><dd>{region}</dd></div>
          <div><dt>CPU</dt><dd>{processor}</dd></div>
          <div><dt>Plan</dt><dd>{plan?.name ?? "Pick a plan"}</dd></div>
          <div><dt>Billing</dt><dd className="capitalize">{cycle}</dd></div>
          <div><dt>Image</dt><dd>{image}</dd></div>
          <div><dt>Hostname</dt><dd>{hostname || "-"}</dd></div>
          <div><dt>Subtotal</dt><dd>{plan ? <Taka value={subtotal} className="text-base" /> : "-"}</dd></div>
          <div><dt>Coupon</dt><dd>{discount ? <span className="text-ok">- <Taka value={discount} className="text-base" /></span> : "-"}</dd></div>
        </dl>
        <div className="mt-3 flex gap-2">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" className="field font-bold uppercase" />
          <button type="button" onClick={() => setApplied(coupon.trim())} className={button("ghost")}>Apply</button>
        </div>
        {applied && applied !== "DEMO10" && <p className="mt-1 text-xs text-bad">That coupon is not valid.</p>}
        <p className="mt-4 text-center text-xs font-bold uppercase tracking-widest text-mut">Total due today</p>
        <p key={subtotal - discount} className="animate-pop text-center text-3xl font-extrabold text-accent">{plan ? <Taka value={subtotal - discount} /> : "-"}</p>
        <div className="mt-4 space-y-3">
          <Notice state={state} />
          {plan ? <Submit className="w-full">Deploy Now</Submit> : <button type="button" disabled className={cx(button(), "w-full")}>Deploy Now</button>}
          <p className="text-center text-xs text-mut">Demo: no real charge. Try coupon DEMO10.</p>
        </div>
      </Card>
    </form>
  );
}
