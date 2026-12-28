import { Icon, ICONS } from "@/components/ui/icon";
import { LogoOnDark } from "@/components/ui/logo";

const REGIONS = [
  { name: "Dhaka, Bangladesh", note: "Local peering", ms: "12 ms" },
  { name: "Singapore", note: "APAC edge", ms: "34 ms" },
  { name: "Off-site backup", note: "Daily snapshots", ms: "41 ms" },
];

/** Dark brand panel beside the auth forms. */
export function AuthDeck() {
  return (
    <aside className="relative hidden flex-col bg-ink p-10 text-ink-fg lg:flex xl:p-14">
      <div className="flex items-center justify-between gap-4">
        <LogoOnDark className="w-40" />
        <span className="text-[11px] font-medium text-ink-fg/50">Customer console</span>
      </div>

      <div className="my-auto max-w-md py-10">
        <h2 className="text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">Cloud infrastructure, under control.</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-fg/60">
          Deploy VPS in Dhaka and Singapore and manage servers, domains, DNS and billing from one console.
        </p>

        <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10">
          {[["Uptime", "99.99%"], ["Deploys today", "128"], ["Avg. latency", "24 ms"]].map(([k, v]) => (
            <div key={k} className="bg-ink px-4 py-3.5">
              <dt className="text-[11px] text-ink-fg/50">{k}</dt>
              <dd className="mt-1 font-mono text-lg font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-8 space-y-3 border-t border-white/10 pt-6">
          {REGIONS.map((r) => (
            <li key={r.name} className="flex items-center justify-between gap-4 text-sm">
              <span className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-signal" />
                <span className="truncate">{r.name}</span>
                <span className="hidden truncate text-ink-fg/40 xl:inline">{r.note}</span>
              </span>
              <span className="font-mono text-xs text-ink-fg/60">{r.ms}</span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink-fg/55">
        <li className="flex items-center gap-2"><Icon d={ICONS.check} className="size-3.5" /> Hardened by default</li>
        <li className="flex items-center gap-2"><Icon d={ICONS.check} className="size-3.5" /> Realtime metrics</li>
        <li className="flex items-center gap-2"><Icon d={ICONS.check} className="size-3.5" /> 24/7 local support</li>
      </ul>
    </aside>
  );
}

/** Compact brand panel shown above the forms on phones and tablets. */
export function AuthBanner() {
  return (
    <div className="rounded-xl bg-ink px-5 py-5 text-ink-fg lg:hidden">
      <p className="text-xs font-medium text-ink-fg/55">MetroVPS customer console</p>
      <p className="mt-1.5 text-xl font-semibold leading-snug tracking-tight">Cloud infrastructure, under control.</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-fg/60">
        <span className="flex items-center gap-1.5"><span aria-hidden className="size-1.5 rounded-full bg-signal" /> All systems operational</span>
        <span className="font-mono">99.99% uptime</span>
      </p>
    </div>
  );
}
