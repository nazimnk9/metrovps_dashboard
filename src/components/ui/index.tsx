export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const button = (variant: "primary" | "ghost" | "danger" = "primary") =>
  cx(
    "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium",
    "transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" && "bg-accent text-accent-fg hover:bg-accent/90",
    variant === "ghost" && "border border-line bg-panel text-fg hover:border-line-strong hover:bg-raise",
    variant === "danger" && "border border-bad/30 bg-panel text-bad hover:bg-bad/10",
  );

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cx("glass rounded-xl p-5", className)} {...props} />;
}

export function PageHeader({ title, note, eyebrow, children }: { title: string; note?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-xs font-medium text-mut">{eyebrow}</p>}
        <h1 className="text-balance break-words text-2xl font-semibold leading-tight tracking-tight sm:text-[1.75rem]">{title}</h1>
        {note && <p className="mt-1.5 max-w-2xl text-pretty text-sm text-mut">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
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
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium capitalize", TONES[value] ?? "bg-raise text-mut")}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {value === "running" ? "Active" : value}
    </span>
  );
}
