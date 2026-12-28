import { Card, cx } from ".";
import { Icon } from "./icon";
import { Taka } from "./taka";

export const WALLET = "M4 7h15v12H4zM4 7l12-3v3M15 13h.01";

export function IconTile({ d, className = "bg-accent/12 text-accent" }: { d: string; className?: string }) {
  return <span className={cx("grid size-11 shrink-0 place-items-center rounded-2xl", className)}><Icon d={d} /></span>;
}

/** Compact labelled metric used above tables and in summary strips. */
export function StatTile({ label, value, icon, tone = "bg-accent/12 text-accent", className }: { label: string; value: React.ReactNode; icon: string; tone?: string; className?: string }) {
  return (
    <div className={cx("glass spot flex items-center gap-3 rounded-[1.4rem] p-4", className)}>
      <IconTile d={icon} className={tone} />
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-mut">{label}</p>
        <div className="mt-1 text-2xl font-extrabold leading-none">{value}</div>
      </div>
    </div>
  );
}

/** A wallet balance. `solid` marks the main wallet. */
export function BalanceCard({ label, value, solid, className }: { label: string; value: number; solid?: boolean; className?: string }) {
  return (
    <Card className={cx("relative flex items-center gap-4 overflow-hidden", solid && "brand-hero border-transparent! text-white", className)}>
      {solid && <span aria-hidden className="absolute inset-0 hero-grid opacity-70" />}
      <span aria-hidden className={cx("absolute -right-10 -top-14 size-40 rounded-full border-[22px] border-current", solid ? "opacity-10" : "opacity-[.05]")} />
      <span aria-hidden className={cx("absolute -bottom-20 -left-10 size-44 rounded-full border-[22px] border-current", solid ? "opacity-[.07]" : "opacity-[.04]")} />
      <IconTile d={WALLET} className={solid ? "relative bg-white/15 text-white ring-1 ring-white/25" : "relative"} />
      <span className="relative">
        <span className={cx("block text-sm font-bold", solid ? "text-white/85" : "text-mut")}>{label}</span>
        <Taka value={value} className={cx("mt-1 text-3xl", !solid && "text-accent")} />
      </span>
    </Card>
  );
}
