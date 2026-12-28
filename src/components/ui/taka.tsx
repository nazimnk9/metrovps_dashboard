import { cx } from ".";

/** An amount in taka. The sign gets its own tinted tile so it never gets lost next to the digits. */
export function Taka({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-[.2em] whitespace-nowrap font-extrabold tabular-nums", className)}>
      <span className="grid h-[1.2em] min-w-[1.2em] place-items-center rounded-[.35em] bg-current/12 font-taka text-[.95em] font-bold leading-none">৳</span>
      {value.toLocaleString("en-US", { maximumFractionDigits: 2 })}
    </span>
  );
}
