import { Card, cx } from ".";
import { Icon } from "./icon";
import { Taka } from "./taka";

export const WALLET = "M4 7h15v12H4zM4 7l12-3v3M15 13h.01";

export function IconTile({ d, className = "bg-accent/10 text-accent" }: { d: string; className?: string }) {
  return <span className={cx("grid size-10 shrink-0 place-items-center rounded-lg", className)}><Icon d={d} className="size-[18px]" /></span>;
}

/** Compact labelled metric used above tables and in summary strips. */
export function StatTile({ label, value, icon, tone = "bg-accent/10 text-accent", className }: { label: string; value: React.ReactNode; icon: string; tone?: string; className?: string }) {
  return (
    <div className={cx("glass flex items-center gap-3.5 rounded-xl p-4", className)}>
      <IconTile d={icon} className={tone} />
      <div className="min-w-0">
        <p className="text-xs font-medium text-mut">{label}</p>
        <div className="mt-1 text-2xl font-semibold leading-none tracking-tight tabular-nums">{value}</div>
      </div>
    </div>
  );
}

/** A wallet balance. `solid` marks the main wallet. */
export function BalanceCard({ label, value, solid, className }: { label: string; value: number; solid?: boolean; className?: string }) {
  return (
    <Card className={cx("flex items-center gap-4", solid && "border-transparent! bg-ink! text-ink-fg!", className)}>
      <IconTile d={WALLET} className={solid ? "bg-white/10 text-ink-fg" : undefined} />
      <span>
        <span className={cx("block text-sm font-medium", solid ? "text-ink-fg/70" : "text-mut")}>{label}</span>
        <Taka value={value} className={cx("mt-1 text-3xl", !solid && "text-fg")} />
      </span>
    </Card>
  );
}
