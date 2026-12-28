"use client";
import { useState } from "react";
import { button, Card, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Taka } from "@/components/ui/taka";
import { DOMAIN_PRICE, EXTENSIONS } from "@/lib/catalog";
import { registerDomain } from "./actions";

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
      <section className="brand-hero relative overflow-hidden rounded-3xl px-5 py-12 text-center text-white">
        <p className="mx-auto mb-3 w-fit rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-bold">★ Special Offer</p>
        <h1 className="text-3xl font-extrabold sm:text-5xl">Get Your .BD Domain Today</h1>
        <p className="mt-2 text-white/80">Secure your digital identity in Bangladesh</p>
        <form onSubmit={search} className="mx-auto mt-6 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter your desired domain name" aria-label="Domain name" className="min-h-12 min-w-0 flex-1 rounded-xl px-4 text-base font-semibold text-ink outline-none transition focus:bg-[#eef5ff]" />
          <button className={button()}>Search Domain</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm font-semibold">{error}</p>}
      </section>
      {label && (
        <Card className="stagger space-y-2">
          {EXTENSIONS.map((ext) => {
            const domain = label + ext;
            return (
              <div key={ext} className="flex flex-wrap items-center gap-3 rounded-2xl bg-panel/70 p-3">
                <span className="mr-auto break-all font-bold">{domain}</span>
                {taken(domain) ? <Status value="unpaid" /> : <><span className="text-sm text-mut"><Taka value={DOMAIN_PRICE} className="text-base text-accent" /> /yr (sample)</span><button onClick={() => setPicked(domain)} className={button(picked === domain ? "primary" : "ghost")}>Register</button></>}
                {taken(domain) && <span className="text-sm text-mut">Not available</span>}
              </div>
            );
          })}
        </Card>
      )}
      {picked && (
        <Card key={picked} className="animate-rise">
          <h2 className="mb-1 text-lg font-bold">Register {picked}</h2>
          <p className="mb-4 text-sm text-mut">Upload the required document. BTCL verifies every .bd registrant.</p>
          <ActionForm action={registerDomain} hidden={{ domain: picked }} submit="Place order" fields={[{ name: "document", type: "file", label: "Identity document", accept: ".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx", hint: "Images, PDF, DOC or DOCX, up to 5 MB", wide: true }]} />
        </Card>
      )}
      <Card>
        <h2 className="text-lg font-bold">Documents required for .bd domains</h2>
        <p className="mb-2 text-sm text-mut">An order cannot be placed without the required documents.</p>
        {[".bd (Direct)", ".com.bd / .net.bd", ".org.bd", ".id.bd", ".info.bd", ".edu.bd / .ac.bd", ".gov.bd / .mil.bd"].map((ext) => (
          <details key={ext} className="border-t border-line py-2.5">
            <summary className="font-bold">{ext}</summary>
            <p className="mt-1 text-sm text-mut">The official document list for {ext} comes from the backend (not included in the demo).</p>
          </details>
        ))}
        <p className="mt-3 rounded-2xl border border-warn/30 bg-warn/10 p-3 text-sm"><b>3-day verification window.</b> All documents must reach us within 3 days of payment or BTCL suspends the domain automatically.</p>
      </Card>
    </div>
  );
}
