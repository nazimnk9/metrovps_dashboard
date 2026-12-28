"use client";
import { useState } from "react";
import { button, Card, cx, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { Taka } from "@/components/ui/taka";
import { DOMAIN_PRICE, EXTENSIONS } from "@/lib/catalog";
import { registerDomain } from "./actions";

const RULES = [".bd (Direct)", ".com.bd / .net.bd", ".org.bd", ".id.bd", ".info.bd", ".edu.bd / .ac.bd", ".gov.bd / .mil.bd"];

export function DomainSearch({ owned }: { owned: string[] }) {
  const [query, setQuery] = useState("");
  const [label, setLabel] = useState("");
  const [picked, setPicked] = useState("");
  const [error, setError] = useState("");
  function search(e: React.FormEvent) {
    e.preventDefault();
    const name = query.trim().toLowerCase().split(".")[0] ?? "";
    const valid = /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$/.test(name);
    setError(valid ? "" : "Use letters, numbers and hyphens (at least 3 characters).");
    setLabel(valid ? name : "");
    setPicked("");
  }
  // Mock availability. The real check belongs to the registry API.
  const taken = (domain: string) => owned.includes(domain) || /^(google|taken|example)\./.test(domain);
  return (
    <div className="space-y-4">
      <section className="brand-hero relative animate-rise overflow-hidden rounded-[1.7rem] px-5 py-12 text-center text-white sm:py-14">
        <span aria-hidden className="absolute inset-0 hero-grid opacity-60" />
        <span aria-hidden className="absolute -left-16 -top-24 size-72 rounded-full border-[30px] border-white/10" />
        <span aria-hidden className="absolute -bottom-28 -right-16 size-80 rounded-full border-[34px] border-white/10" />
        <div className="relative">
          <p className="mx-auto mb-4 w-fit rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-bold backdrop-blur">Special offer · <Taka value={DOMAIN_PRICE} className="ml-1 text-xs" /> / year</p>
          <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">Get your <span className="text-gradient">.BD domain</span> today</h1>
          <p className="mx-auto mt-3 max-w-md text-pretty text-sm text-white/75 sm:text-base">Secure your digital identity in Bangladesh with local support and instant DNS control.</p>
          <form onSubmit={search} className="mx-auto mt-7 flex max-w-2xl flex-col gap-2 rounded-[1.3rem] bg-white p-2 shadow-2xl sm:flex-row">
            <label className="sr-only" htmlFor="domain-query">Domain name</label>
            <input id="domain-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter your desired domain name" className="min-h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-base font-semibold text-ink outline-none placeholder:text-mut focus:bg-[#eef5ff]" />
            <button className={cx(button(), "h-12 sm:px-6")}><Icon d={ICONS.search} className="size-4" /> Search Domain</button>
          </form>
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#ffd6d6]">{error}</p>}
        </div>
      </section>

      {label && (
        <Card className="stagger space-y-2">
          <p className="mb-1 px-1 text-sm text-mut">Results for <b className="font-mono text-fg">{label}</b></p>
          {EXTENSIONS.map((ext) => {
            const domain = label + ext;
            const unavailable = taken(domain);
            const selected = picked === domain;
            return (
              <div key={ext} className={cx("flex flex-wrap items-center gap-3 rounded-2xl border p-3.5 transition duration-200", selected ? "border-accent bg-accent/5 ring-1 ring-accent/25" : "border-line/70 bg-panel/60")}>
                <span className="mr-auto break-all font-mono font-bold">{domain}</span>
                {unavailable ? (
                  <span className="flex flex-wrap items-center gap-2 text-sm text-mut"><Status value="unpaid" /><span className="text-xs">Not available</span></span>
                ) : (
                  <>
                    <span className="text-sm text-mut"><Taka value={DOMAIN_PRICE} className="text-base text-accent" /> <span className="text-xs">/yr (sample)</span></span>
                    <button onClick={() => setPicked(selected ? "" : domain)} className={button(selected ? "primary" : "ghost")}>{selected ? "Selected" : "Register"}</button>
                  </>
                )}
              </div>
            );
          })}
        </Card>
      )}

      {picked && (
        <Card key={picked} className="animate-pop border-accent/40!">
          <div className="mb-1 flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-accent/10 text-accent"><Icon d={ICONS.globe} className="size-4" /></span>
            <h2 className="text-lg font-bold">Register {picked}</h2>
          </div>
          <p className="mb-4 text-sm text-mut">Upload the required document. BTCL verifies every .bd registrant.</p>
          <ActionForm action={registerDomain} hidden={{ domain: picked }} submit="Place order" fields={[{ name: "document", type: "file", label: "Identity document", accept: ".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx", hint: "Images, PDF, DOC or DOCX, up to 5 MB", wide: true }]} />
        </Card>
      )}

      <Card className="animate-rise">
        <h2 className="text-lg font-bold">Documents required for .bd domains</h2>
        <p className="mb-2 mt-1 text-sm text-mut">An order cannot be placed without the required documents.</p>
        <div className="divide-y divide-line/70">
          {RULES.map((ext) => (
            <details key={ext} className="group py-3">
              <summary className="flex items-center justify-between gap-3 font-bold">
                {ext}
                <Icon d={ICONS.chevron} className="size-4 rotate-90 text-mut transition group-open:-rotate-90" />
              </summary>
              <p className="mt-1.5 text-sm text-mut">The official document list for {ext} comes from the backend (not included in the demo).</p>
            </details>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-2.5 rounded-2xl border border-warn/25 bg-warn/8 p-3 text-sm"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-warn/15 text-[11px] font-bold text-warn">!</span><span><b>3-day verification window.</b> All documents must reach us within 3 days of payment or BTCL suspends the domain automatically.</span></p>
      </Card>
    </div>
  );
}
