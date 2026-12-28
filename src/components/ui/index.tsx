import { T } from "@/components/i18n";
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const button = (variant: "primary" | "ghost" | "danger" = "primary") =>
  cx(
    "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold",
    "transition-all duration-150 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" && "bg-accent text-accent-fg hover:brightness-110",
    variant === "ghost" && "bg-accent/10 text-accent hover:bg-accent/18",
    variant === "danger" && "bg-bad/10 text-bad hover:bg-bad hover:text-white",
  );

/** A surface. With `title` it gets a header row and a padded body. */
export function Card({ className, title, note, actions, flush, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; note?: React.ReactNode; actions?: React.ReactNode; flush?: boolean }) {
  if (!title) return <section className={cx("glass rounded-2xl p-5 sm:p-6", className)} {...props}>{children}</section>;
  return (
    <section className={cx("glass rounded-2xl", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold tracking-tight before:mr-2 before:inline-block before:h-4 before:w-1 before:rounded-sm before:bg-accent before:align-[-2px]"><T>{title}</T></h2>
          {note && <p className="mt-0.5 text-xs text-mut"><T>{note}</T></p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className={flush ? "pt-3" : "p-5 sm:p-6"}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, note, eyebrow, children }: { title: string; note?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 inline-block rounded-md bg-accent/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[.12em] text-accent"><T>{eyebrow}</T></p>}
        <h1 className="text-balance break-words text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.125rem]"><T>{title}</T></h1>
        {note && <p className="mt-1 max-w-2xl text-pretty text-sm text-mut"><T>{note}</T></p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

const TONE_GROUPS: [string, string[]][] = [
  ["text-ok bg-ok/12", ["running", "active", "paid", "answered", "credit", "attached", "enabled", "operational", "ok", "allow", "resolved"]],
  ["text-bad bg-bad/12", ["stopped", "unpaid", "debit", "on hold", "firing", "deny", "outage"]],
  ["text-warn bg-warn/12", ["pending", "pre-order", "invited", "degraded", "rescue", "maintenance", "off"]],
  ["text-accent bg-accent/12", ["customer reply", "in progress", "available", "default", "locked"]],
];
const TONES: Record<string, string> = Object.fromEntries(TONE_GROUPS.flatMap(([tone, names]) => names.map((n) => [n, tone])));

export function Status({ value }: { value: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold capitalize", TONES[value] ?? "bg-raise text-mut")}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      <T>{value === "running" ? "Active" : value}</T>
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border-2 border-dashed border-line px-4 py-8 text-center text-sm text-mut">{children}</p>;
}
