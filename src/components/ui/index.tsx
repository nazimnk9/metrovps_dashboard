export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const button = (variant: "primary" | "ghost" | "danger" = "primary") =>
  cx(
    "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold",
    "transition duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" && "bg-linear-to-b from-[#0a74ff] to-[#0058e8] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.2),0_1px_2px_rgb(0_60_170/.4)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/.2),0_8px_20px_-8px_#0061ff] hover:brightness-110",
    variant === "ghost" && "border border-line bg-panel shadow-soft hover:border-accent/50 hover:bg-raise",
    variant === "danger" && "border border-bad/30 text-bad hover:bg-bad/10",
  );

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cx("glass rounded-3xl p-5 sm:p-6", className)} {...props} />;
}

export function PageHeader({ title, note, children }: { title: string; note?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex animate-rise flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {note && <p className="mt-1 text-sm text-mut">{note}</p>}
      </div>
      {children}
    </header>
  );
}

const TONES: Record<string, string> = {
  running: "text-ok bg-ok/10", active: "text-ok bg-ok/10", paid: "text-ok bg-ok/10", answered: "text-ok bg-ok/10", credit: "text-ok bg-ok/10",
  stopped: "text-bad bg-bad/10", unpaid: "text-bad bg-bad/10", debit: "text-bad bg-bad/10", "on hold": "text-bad bg-bad/10",
  pending: "text-warn bg-warn/10", "pre-order": "text-warn bg-warn/10",
  "customer reply": "text-accent bg-accent/10", "in progress": "text-accent bg-accent/10",
};

export function Status({ value }: { value: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize", TONES[value] ?? "bg-raise text-mut")}>
      <span className="relative flex size-1.5">
        {value === "running" && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
        <span className="size-1.5 rounded-full bg-current" />
      </span>
      {value === "running" ? "Active" : value}
    </span>
  );
}
