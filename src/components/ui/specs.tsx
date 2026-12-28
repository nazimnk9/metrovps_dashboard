import type { Plan } from "@/lib/catalog";
import { cx } from ".";
import { Icon } from "./icon";

const ICON = {
  CPU: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  RAM: "M3 7h18v9H3zM7 16v3M12 16v3M17 16v3M7 10v3M12 10v3M17 10v3",
  Storage: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  Traffic: "M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4",
};

/** Plan resources: chips in a list row, tiles in a card. */
export function Specs({ plan, disk, inline }: { plan: Plan; disk: string; inline?: boolean }) {
  const items = [["CPU", `${plan.cpu} vCPU`], ["RAM", `${plan.ram} GB`], ["Storage", `${plan.disk} GB ${disk}`], ["Traffic", `${plan.bandwidth} GB`]] as const;
  return (
    <span className={cx(inline ? "mt-2 flex flex-wrap gap-1.5" : "grid grid-cols-2 gap-2")}>
      {items.map(([label, value]) => (
        <span key={label} title={label} className={cx("flex items-center gap-2 rounded-xl bg-raise", inline ? "px-2 py-1 text-xs" : "p-2.5")}>
          <span className={cx("grid shrink-0 place-items-center rounded-lg bg-accent/10 text-accent", inline ? "size-5" : "size-7")}><Icon d={ICON[label]} className={inline ? "size-3" : "size-4"} /></span>
          <span>
            {!inline && <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-mut">{label}</span>}
            <span className="block text-[13px] font-extrabold">{value}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
