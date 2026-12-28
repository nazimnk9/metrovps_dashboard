"use client";
import { T } from "@/components/i18n";
import Link from "next/link";
import { useState } from "react";
import { cx, Empty } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { togglePin } from "@/features/resources/actions";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { GROUPS } from "@/components/layout/nav";

/** What can be done on each page, so people can find a task without knowing where it lives. */
const OPERATIONS: Record<string, string> = {
  "/overview": "summary health spending renewals", "/all": "every module operation", "/reports": "download csv json export data", "/notifications": "alerts mark read", "/activity": "history audit export", "/status": "uptime incidents maintenance",
  "/servers": "clone billing cycle start stop reboot bulk manage rename resize rebuild destroy console password rescue lock", "/deploy": "order create server coupon", "/volumes": "disk attach detach resize delete", "/backups": "snapshot restore delete",
  "/firewalls": "port rule allow deny", "/ips": "reverse dns ptr order release", "/monitoring": "cpu memory disk alert rule", "/domains": "renew nameserver auto-renew", "/domains/register": "search buy .bd",
  "/dns": "zone record edit import export", "/billing": "invoice pay all print pdf", "/billing/add-funds": "deposit top up voucher auto apply", "/billing/transactions": "payments history", "/billing/payment-methods": "bkash nagad card auto top-up",
  "/billing/usage": "cost budget estimate", "/referrals": "affiliate link", "/b2b": "reseller pricing", "/b2b/ledger": "credit history", "/b2b/transfer": "move credit", "/b2b/api": "key rotate ip whitelist",
  "/security/2fa": "authenticator", "/security/ssh-keys": "add delete key", "/security/passkeys": "biometric", "/security/sessions": "devices sign out", "/developers": "token webhook",
  "/billing/renewals": "due date recurring monthly cost cancel auto-renew", "/limits": "quota maximum increase", "/tools": "password generator subnet cidr calculator chmod permissions",
  "/cloud/scripts": "startup shell script run create edit delete",
  "/verification": "email mobile otp nid identity kyc",
  "/support": "ticket reply close reopen rate", "/support/new": "open ticket attachment", "/support/knowledge": "help articles", "/settings": "profile company email avatar preferences", "/settings/password": "change password", "/team": "invite role remove",
};

export function Hub({ counts, pins }: { counts: Record<string, number>; pins: string[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => `${g.title} ${i.label} ${OPERATIONS[i.href] ?? "create edit pause resume delete duplicate bulk"}`.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  return (
    <section aria-label="All services and operations">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight"><T>All services and operations</T></h2>
        <div className="w-full sm:w-80"><Input name="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search e.g. restore, invoice" aria-label="Find a service or operation" /></div>
      </div>
      {!groups.length && <Empty><T>Nothing matches “</T>{query}”.</Empty>}
      <div className="gap-4 sm:columns-2 xl:columns-3 2xl:columns-4">
        {groups.map((g) => (
          <div key={g.title} className="glass mb-4 break-inside-avoid rounded-2xl p-4">
            <p className="mb-2 flex items-center gap-2.5 font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-fg"><Icon d={g.icon} className="size-4" /></span><T>{g.title}</T></p>
            <ul>
              {g.items.map((i) => (
                <li key={i.href} className="flex items-center gap-1">
                  <Link href={i.href} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 text-sm font-semibold hover:bg-raise hover:text-accent">
                    <Icon d={i.icon} className="size-4 text-mut" />
                    <span className="min-w-0 flex-1 truncate"><T>{i.label}</T></span>
                    {counts[i.href] !== undefined && <span className={cx("rounded-full px-2 text-xs font-bold", counts[i.href] ? "bg-accent/12 text-accent" : "bg-raise text-mut")}>{counts[i.href]}</span>}
                  </Link>
                  <ActionForm key={String(pins.includes(i.href))} action={togglePin} hidden={{ href: i.href }} submit={pins.includes(i.href) ? "★" : "☆"} variant="ghost" small />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
