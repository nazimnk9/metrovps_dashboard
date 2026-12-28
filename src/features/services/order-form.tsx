"use client";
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
const tile = "cursor-pointer rounded-lg border border-line bg-panel text-left transition-colors hover:border-line-strong";
const on = "border-accent! bg-accent/5!";

function Step({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-7 place-items-center rounded-md bg-raise font-mono text-[11px] font-semibold text-mut">{String(n).padStart(2, "0")}</span>
        <h2 className="mr-auto text-base font-semibold">{title}</h2>
        {note && <span className="max-w-[60%] truncate text-xs text-mut">{note}</span>}
      </div>
      {children}
    </Card>
  );
}

function Segment<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-raise p-0.5">
      {options.map((o) => (
        <button type="button" key={o} aria-pressed={value === o} onClick={() => onChange(o)}
          className={cx("rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors", value === o ? "bg-accent font-semibold text-accent-fg" : "text-mut hover:text-fg")}>{o}</button>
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
    <form action={action} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]" noValidate>
      {Object.entries({ region, planId: plan?.id ?? "", cycle, os: image, hostname, coupon: applied, sshKeyId: sshKey }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="space-y-4">
        <Step n={1} title="Region">
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            {REGIONS.map((r) => (
              <button type="button" key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={cx(tile, "flex w-full items-center gap-3 p-4 sm:w-auto sm:min-w-52 sm:flex-1 sm:flex-none", region === r && on)}>
                <Flag region={r} className="h-7 w-11" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r}</span>
                  <span className="block truncate text-xs text-mut">{r === "Bangladesh" ? "Dhaka · local peering" : "Singapore · APAC edge"}</span>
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
          <div className="space-y-2">
            {PLANS.filter((p) => p.processor === processor).map((p) => {
              const picked = plan?.id === p.id;
              return (
                <button type="button" key={p.id} aria-pressed={picked} onClick={() => setPlan(p.id)} className={cx(tile, "flex w-full flex-wrap items-center gap-3 p-4", picked && on)}>
                  <Check on={picked} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{p.name}</span>
                      {p.popular && <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-fg">Popular</span>}
                      {isPreorder(region, processor) && <span className="rounded-md bg-warn/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warn">Pre-order</span>}
                    </span>
                    <Specs plan={p} disk="NVMe" inline />
                  </span>
                  <span className="text-right">
                    <span className="block text-xl font-semibold tabular-nums"><Taka value={priceFor(p, cycle)} /><span className="text-xs font-normal text-mut">{PER[cycle]}</span></span>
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
          <label className="block text-sm font-medium">Server hostname
            <span className="mt-1.5 block font-normal"><Input name="hostnameText" value={hostname} onChange={(e) => setHostname(e.target.value)} /></span>
          </label>
          {error("hostname")}
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1 text-sm font-medium">
              <span className="mb-1.5 block">SSH key to install (optional)</span>
              <Select label="SSH key to install" icon="M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L4 20M7 17l2 2" value={sshKey} onChange={setSshKey} options={[{ value: "", label: "None" }, ...sshKeys.map((k) => ({ value: k.id, label: k.name }))]} />
            </div>
            <Link href="/security/ssh-keys" className={button("ghost")}>Manage SSH keys</Link>
          </div>
        </Step>
      </div>

      <Card className="xl:sticky xl:top-0 xl:flex xl:max-h-[calc(100dvh-7.5rem)] xl:flex-col xl:overflow-hidden">
        <div className="shrink-0 border-b border-line pb-4">
          <p className="text-xs font-medium text-mut">Deployment summary</p>
          <p className="mt-1 font-mono text-[11px] text-mut">{region} · {processor} · {cycle}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{plan ? <Taka value={subtotal - discount} /> : "—"}</p>
          <p className="mt-1.5 text-xs text-mut">
            {!plan ? "Pick a plan to see the price" : discount ? <>Coupon DEMO10 applied — you save <Taka value={discount} className="text-ok" /></> : "Total due today"}
          </p>
        </div>

        <dl className="rows mt-1 min-h-0 text-sm xl:flex-1 xl:overflow-y-auto">
          <div><dt>Plan</dt><dd>{plan?.name ?? "Pick a plan"}</dd></div>
          <div><dt>Image</dt><dd>{image}</dd></div>
          <div><dt>Hostname</dt><dd>{hostname || "-"}</dd></div>
          <div><dt>Subtotal</dt><dd>{plan ? <Taka value={subtotal} className="text-sm" /> : "-"}</dd></div>
          <div><dt>Coupon</dt><dd>{discount ? <span className="text-ok">- <Taka value={discount} className="text-sm" /></span> : "-"}</dd></div>
        </dl>

        <div className="mt-3 shrink-0 border-t border-line pt-3">
          <div className="flex gap-2">
            <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" className="field font-mono uppercase" />
            <button type="button" onClick={() => setApplied(coupon.trim())} className={button("ghost")}>Apply</button>
          </div>
          {applied && applied !== "DEMO10" && <p className="mt-1.5 text-xs font-medium text-bad">That coupon is not valid.</p>}
          <div className="mt-4 space-y-3">
            <Notice state={state} />
            {plan ? <Submit className="h-11 w-full">Deploy Now</Submit> : <button type="button" disabled className={cx(button(), "h-11 w-full")}>Deploy Now</button>}
            <p className="text-center text-xs text-mut">Demo: no real charge. Try coupon <b className="font-mono font-medium text-accent">DEMO10</b>.</p>
          </div>
        </div>
      </Card>
    </form>
  );
}
