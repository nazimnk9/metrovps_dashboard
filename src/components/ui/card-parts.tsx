import { Card, cx } from ".";
import { Icon } from "./icon";
import { Taka } from "./taka";

export const WALLET = "M4 7h15v12H4zM4 7l12-3v3M15 13h.01";

export function IconTile({ d, className = "bg-accent/12 text-accent" }: { d: string; className?: string }) {
  return <span className={cx("grid size-11 shrink-0 place-items-center rounded-2xl", className)}><Icon d={d} /></span>;
}

/** A wallet balance. `solid` marks the main wallet. */
export function BalanceCard({ label, value, solid, className }: { label: string; value: number; solid?: boolean; className?: string }) {
  return (
    <Card className={cx("relative flex items-center gap-4 overflow-hidden", solid && "brand-hero border-white/30! text-white", className)}>
      <span aria-hidden className="absolute -right-8 -top-10 size-32 rounded-full border-[18px] border-current opacity-[.07]" />
      <IconTile d={WALLET} className={solid ? "bg-white/20 text-white" : undefined} />
      <span>
        <span className={cx("block text-sm font-bold", solid ? "text-white/85" : "text-mut")}>{label}</span>
        <Taka value={value} className={cx("mt-1 text-3xl", !solid && "text-accent")} />
      </span>
    </Card>
  );
}
