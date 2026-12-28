"use client";
import { T } from "@/components/i18n";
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
      <section className="glass rounded-3xl p-8 text-center sm:p-12">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-xs font-medium text-mut"><T>.BD domain registration</T></p>
          <p className="text-xs text-mut"><T>From</T> <Taka value={DOMAIN_PRICE} className="text-sm text-fg" /> <T>/ year</T></p>
        </div>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight sm:text-3xl"><T>Find your .BD domain</T></h1>
        <p className="mx-auto mt-1.5 max-w-xl text-sm text-mut"><T>Secure your digital identity in Bangladesh with local support and instant DNS control.</T></p>
        <form onSubmit={search} className="mx-auto mt-6 flex max-w-2xl flex-col gap-2 rounded-3xl bg-raise p-2 sm:flex-row">
          <label className="sr-only" htmlFor="domain-query"><T>Domain name</T></label>
          <input id="domain-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter your desired domain name" className="field min-h-11! flex-1 text-[15px]" />
          <button className={cx(button(), "h-11 sm:px-5")}><Icon d={ICONS.search} className="size-4" /> <T>Search Domain</T></button>
        </form>
        {error && <p role="alert" className="mt-2.5 text-sm font-medium text-bad">{error}</p>}
      </section>

      {label && (
        <Card className="grid gap-3 md:grid-cols-2">
          <p className="text-sm text-mut md:col-span-2"><T>Results for</T> <b className="font-mono font-semibold text-fg"><T>{label}</T></b></p>
          {EXTENSIONS.map((ext) => {
            const domain = label + ext;
            const unavailable = taken(domain);
            const selected = picked === domain;
            return (
              <div key={ext} className={cx("flex flex-wrap items-center gap-3 rounded-lg border p-3.5 transition-colors", selected ? "border-accent bg-accent/5" : "border-line bg-panel")}>
                <span className="mr-auto break-all font-mono font-semibold">{domain}</span>
                {unavailable ? (
                  <span className="flex flex-wrap items-center gap-2 text-sm text-mut"><Status value="unpaid" /><span className="text-xs"><T>Not available</T></span></span>
                ) : (
                  <>
                    <span className="text-sm text-mut"><Taka value={DOMAIN_PRICE} className="text-sm text-fg" /> <span className="text-xs"><T>/yr (sample)</T></span></span>
                    <button onClick={() => setPicked(selected ? "" : domain)} className={button(selected ? "primary" : "ghost")}><T>{selected ? "Selected" : "Register"}</T></button>
                  </>
                )}
              </div>
            );
          })}
        </Card>
      )}

      {picked && (
        <Card key={picked} className="animate-pop border-accent!">
          <div className="mb-1 flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-accent/10 text-accent"><Icon d={ICONS.globe} className="size-4" /></span>
            <h2 className="text-base font-semibold"><T>Register</T> {picked}</h2>
          </div>
          <p className="mb-4 text-sm text-mut"><T>Upload the required document. BTCL verifies every .bd registrant.</T></p>
          <ActionForm action={registerDomain} hidden={{ domain: picked }} submit="Place order" fields={[{ name: "document", type: "file", label: "Identity document", accept: ".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx", hint: "Images, PDF, DOC or DOCX, up to 5 MB", wide: true }]} />
        </Card>
      )}

      <Card className="animate-rise">
        <h2 className="text-base font-semibold"><T>Documents required for .bd domains</T></h2>
        <p className="mb-2 mt-1 text-sm text-mut"><T>An order cannot be placed without the required documents.</T></p>
        <div className="divide-y divide-line">
          {RULES.map((ext) => (
            <details key={ext} className="group py-3">
              <summary className="flex items-center justify-between gap-3 text-sm font-medium">
                {ext}
                <Icon d={ICONS.chevron} className="size-4 rotate-90 text-mut transition-transform group-open:-rotate-90" />
              </summary>
              <p className="mt-1.5 text-sm text-mut"><T>The official document list for</T> {ext} <T>comes from the backend (not included in the demo).</T></p>
            </details>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-2.5 rounded-lg border border-warn/25 bg-warn/5 p-3 text-sm"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-warn/10 text-[11px] font-bold text-warn">!</span><span><b className="font-semibold"><T>3-day verification window.</T></b> <T>All documents must reach us within 3 days of payment or BTCL suspends the domain automatically.</T></span></p>
      </Card>
    </div>
  );
}
