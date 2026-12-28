export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const button = (variant: "primary" | "ghost" | "danger" = "primary") =>
  cx(
    "group/btn inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-bold",
    "transition-all duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" &&
      "bg-linear-to-b from-[#1a7bff] to-[#0052e0] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.28),0_1px_2px_rgb(0_50_150/.45),0_10px_24px_-14px_#0061ff] hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[inset_0_1px_0_rgb(255_255_255/.28),0_14px_30px_-12px_#0061ff]",
    variant === "ghost" && "border border-line bg-panel text-fg shadow-soft hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent",
    variant === "danger" && "border border-bad/30 bg-bad/5 text-bad hover:-translate-y-0.5 hover:border-bad/50 hover:bg-bad/10",
  );

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cx("glass rounded-[1.6rem] p-5 sm:p-6", className)} {...props} />;
}

export function PageHeader({ title, note, eyebrow, children }: { title: string; note?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex animate-rise flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            <span className="relative flex size-1.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
            </span>
            {eyebrow}
          </p>
        )}
        <h1 className="text-balance break-words text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-[2.15rem]">{title}</h1>
        {note && <p className="mt-1.5 max-w-2xl text-pretty text-sm text-mut">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

const TONES: Record<string, string> = {
  running: "text-ok bg-ok/10 ring-ok/25", active: "text-ok bg-ok/10 ring-ok/25", paid: "text-ok bg-ok/10 ring-ok/25", answered: "text-ok bg-ok/10 ring-ok/25", credit: "text-ok bg-ok/10 ring-ok/25",
  stopped: "text-bad bg-bad/10 ring-bad/25", unpaid: "text-bad bg-bad/10 ring-bad/25", debit: "text-bad bg-bad/10 ring-bad/25", "on hold": "text-bad bg-bad/10 ring-bad/25",
  pending: "text-warn bg-warn/10 ring-warn/25", "pre-order": "text-warn bg-warn/10 ring-warn/25",
  "customer reply": "text-accent bg-accent/10 ring-accent/25", "in progress": "text-accent bg-accent/10 ring-accent/25",
};

export function Status({ value }: { value: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold capitalize ring-1 ring-inset", TONES[value] ?? "bg-raise text-mut ring-line")}>
      <span className="relative flex size-1.5">
        {value === "running" && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
        <span className="size-1.5 rounded-full bg-current" />
      </span>
      {value === "running" ? "Active" : value}
    </span>
  );
}
