"use client";
import { T } from "@/components/i18n";
import Link from "next/link";
import { useActionState, useState } from "react";
import { button, Card, cx } from "@/components/ui";
import { Flag } from "@/components/ui/flag";
import { Notice, Submit } from "@/components/ui/form";
import { Icon, ICONS } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Specs } from "@/components/ui/specs";
import { Taka } from "@/components/ui/taka";
import { APPLICATIONS, isPreorder, PLANS, priceFor, REGIONS, SYSTEMS } from "@/lib/catalog";
import type { Cycle, Processor, Region, SshKey } from "@/lib/types";
import { deploy } from "./actions";

const PER: Record<Cycle, string> = { hourly: "/hr", monthly: "/mo", yearly: "/yr" };
const tile = "cursor-pointer rounded-2xl border-2 border-transparent bg-raise text-left transition-colors hover:border-line-strong";
const on = "border-accent! bg-accent/8!";

function Step({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={`step-${n}`} className="grid scroll-mt-4 gap-4 xl:grid-cols-[14rem_minmax(0,1fr)]">
      <div>
        <span className="grid size-10 place-items-center rounded-full bg-fg font-bold text-bg">{n}</span>
        <h2 className="mt-3 text-lg font-extrabold tracking-tight"><T>{title}</T></h2>
        {note && <p className="mt-1 text-xs text-mut"><T>{note}</T></p>}
      </div>
      <Card>{children}</Card>
    </section>
  );
}

function Segment<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-full bg-raise p-1">
      {options.map((o) => (
        <button type="button" key={o} aria-pressed={value === o} onClick={() => onChange(o)}
          className={cx("rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-colors", value === o ? "bg-fg text-bg" : "text-mut hover:text-fg")}>{o}</button>
      ))}
    </div>
  );
}

function Check({ on: picked }: { on: boolean }) {
  return (
    <span aria-hidden className={cx("grid size-5 shrink-0 place-items-center rounded-full border transition-colors", picked ? "border-accent bg-accent text-accent-fg" : "border-line-strong text-transparent")}>
      <Icon d={ICONS.check} className="size-3" />
    </span>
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
  const error = (k: string) => state.errors?.[k] && <p role="alert" className="mt-1.5 text-xs font-medium text-bad">{state.errors[k]![0]}</p>;

  return (
    <form action={action} className="space-y-8" noValidate>
      {Object.entries({ region, planId: plan?.id ?? "", cycle, os: image, hostname, coupon: applied, sshKeyId: sshKey }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="space-y-8">
        <Step n={1} title="Region">
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            {REGIONS.map((r) => (
              <button type="button" key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={cx(tile, "flex w-full items-center gap-3 p-4 sm:w-auto sm:min-w-52 sm:flex-1 sm:flex-none", region === r && on)}>
                <Flag region={r} className="h-7 w-11" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r}</span>
                  <span className="block truncate text-xs text-mut"><T>{r === "Bangladesh" ? "Dhaka · local peering" : "Singapore · APAC edge"}</T></span>
                </span>
                <Check on={region === r} />
              </button>
            ))}
          </div>
        </Step>

        <Step n={2} title="Select plan">
          <div className="mb-4 flex flex-wrap gap-3">
            <Segment value={processor} options={["Intel", "AMD"]} onChange={setProcessor} />
            <Segment value={cycle} options={["hourly", "monthly", "yearly"]} onChange={setCycle} />
          </div>
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {PLANS.filter((p) => p.processor === processor).map((p) => {
              const picked = plan?.id === p.id;
              return (
                <button type="button" key={p.id} aria-pressed={picked} onClick={() => setPlan(p.id)} className={cx(tile, "flex w-full flex-wrap content-start items-start gap-3 p-5", picked && on)}>
                  <Check on={picked} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{p.name}</span>
                      {p.popular && <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-fg"><T>Popular</T></span>}
                      {isPreorder(region, processor) && <span className="rounded-md bg-warn/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warn"><T>Pre-order</T></span>}
                    </span>
                    <Specs plan={p} disk="NVMe" inline />
                  </span>
                  <span className="w-full border-t border-line pt-3">
                    <span className="block text-2xl font-extrabold tabular-nums"><Taka value={priceFor(p, cycle)} /><span className="text-xs font-normal text-mut">{PER[cycle]}</span></span>
                  </span>
                </button>
              );
            })}
          </div>
          {error("planId")}
        </Step>

        <Step n={3} title="Operating system / application" note={image}>
          <div className="mb-4"><Segment value={tab} options={["Operating System", "Applications"]} onChange={setTab} /></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {tab === "Operating System"
              ? SYSTEMS.map((s) => {
                  const picked = s.versions.find((v) => image === `${s.name} ${v}`);
                  return (
                    <div key={s.name} className={cx(tile, "p-3 text-center", picked && on)}>
                      <button type="button" onClick={() => setImage(`${s.name} ${s.versions[0]}`)} className="block w-full">
                        <span className={cx("mx-auto mb-1.5 grid size-8 place-items-center rounded-md text-xs font-semibold transition-colors", picked ? "bg-accent text-accent-fg" : "bg-raise text-mut")}>{s.name[0]}</span>
                        <span className="text-sm font-medium">{s.name}</span>
                      </button>
                      <div className="mt-2"><Select small label={`${s.name} version`} value={picked ?? s.versions[0]} options={s.versions} onChange={(v) => setImage(`${s.name} ${v}`)} /></div>
                    </div>
                  );
                })
              : APPLICATIONS.map((a) => (
                  <button type="button" key={a} aria-pressed={image === a} onClick={() => setImage(a)} className={cx(tile, "flex items-center justify-center gap-2 p-4 text-center text-sm font-medium", image === a && on)}>
                    <Check on={image === a} />{a}
                  </button>
                ))}
          </div>
          {error("os")}
        </Step>

        <Step n={4} title="Server details">
          <label className="block text-sm font-medium"><T>Server hostname</T>
            <span className="mt-1.5 block font-normal"><Input name="hostnameText" value={hostname} onChange={(e) => setHostname(e.target.value)} /></span>
          </label>
          {error("hostname")}
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1 text-sm font-medium">
              <span className="mb-1.5 block"><T>SSH key to install (optional)</T></span>
              <Select label="SSH key to install" icon="M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L4 20M7 17l2 2" value={sshKey} onChange={setSshKey} options={[{ value: "", label: "None" }, ...sshKeys.map((k) => ({ value: k.id, label: k.name }))]} />
            </div>
            <Link href="/security/ssh-keys" className={button("ghost")}><T>Manage SSH keys</T></Link>
          </div>
        </Step>
      </div>

      <div className="glass sticky bottom-16 z-10 rounded-3xl p-4 md:bottom-0 sm:p-5">
        <Notice state={state} />
        <div className="flex flex-wrap items-center gap-4">
          <div className="mr-auto min-w-0">
            <p className="truncate text-sm font-bold">{plan?.name ?? "Pick a plan"} · {region} · {cycle}</p>
            <p className="truncate text-xs text-mut">{image} · {hostname || "no hostname"}{discount ? <> <T>· you save</T> <Taka value={discount} className="text-ok" /></> : null}</p>
            {applied && applied !== "DEMO10" && <p className="text-xs font-bold text-bad"><T>That coupon is not valid.</T></p>}
          </div>
          <div className="flex gap-2">
            <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon: DEMO10" aria-label="Coupon code" className="field w-40! font-mono uppercase" />
            <button type="button" onClick={() => setApplied(coupon.trim())} className={button("ghost")}><T>Apply</T></button>
          </div>
          <p className="text-3xl font-extrabold tabular-nums"><T>{plan ? <Taka value={subtotal - discount} /> : "—"}</T></p>
          {plan ? <Submit className="h-12! px-8!"><T>Deploy now</T></Submit> : <button type="button" disabled className={cx(button(), "h-12! px-8!")}><T>Deploy now</T></button>}
        </div>
      </div>
    </form>
  );
}
