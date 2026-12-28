import { T } from "@/components/i18n";
import { cx } from ".";
import { Icon } from "./icon";
import { Taka } from "./taka";

export const WALLET = "M4 7h15v12H4zM4 7l12-3v3M15 13h.01";

export function IconTile({ d, className = "bg-accent text-accent-fg" }: { d: string; className?: string }) {
  return <span className={cx("grid size-11 shrink-0 place-items-center rounded-2xl", className)}><Icon d={d} className="size-5" /></span>;
}

export interface Metric { label: string; value: React.ReactNode; icon: string; tone?: string; note?: React.ReactNode }

/** One joined strip of key figures. */
export function Stats({ items }: { items: Metric[] }) {
  return (
    <dl className="glass mb-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border-t-[3px] border-accent bg-line! min-[480px]:grid-cols-2 xl:grid-cols-4">
      {items.map((m) => (
        <div key={m.label} className="flex items-center gap-4 bg-panel p-5">
          <IconTile d={m.icon} className={m.tone} />
          <div className="min-w-0">
            <dt className="text-xs font-semibold text-mut"><T>{m.label}</T></dt>
            <dd className="mt-1 text-2xl font-extrabold leading-none tracking-tight tabular-nums">{m.value}</dd>
            {m.note && <dd className="mt-1.5 text-xs text-mut"><T>{m.note}</T></dd>}
          </div>
        </div>
      ))}
    </dl>
  );
}

/** A wallet balance. `solid` marks the main wallet. */
export function BalanceCard({ label, value, solid, className }: { label: string; value: number; solid?: boolean; className?: string }) {
  return (
    <section className={cx("glass relative overflow-hidden rounded-2xl p-6", solid && "bg-accent! text-white", className)}>
      {solid && <span aria-hidden className="absolute -right-8 -top-10 size-36 rounded-full border-[18px] border-white/10" />}
      <p className={cx("flex items-center gap-2 text-sm font-semibold", solid ? "text-white/75" : "text-mut")}><Icon d={WALLET} className="size-4" /><T>{label}</T></p>
      <Taka value={value} className="mt-3 text-4xl" />
    </section>
  );
}
