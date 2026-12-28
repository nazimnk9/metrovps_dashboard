import Link from "next/link";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { icon } from "./nav";

const ITEMS = [["/overview", "Dashboard"], ["/servers", "My Services"], ["/deploy", "Order"], ["/billing", "Invoices"], ["/support", "Tickets"]] as const;

/** Floating bottom navigation for phones. The last button opens the full menu. */
export function Dock({ current, onMore }: { current?: string; onMore: () => void }) {
  return (
    <nav aria-label="Quick navigation" className="glass fixed bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-[1.6rem] p-1.5 md:hidden">
      {ITEMS.map(([href, label]) => {
        const active = current === href;
        return (
          <Link key={href} href={href} aria-label={label} aria-current={active ? "page" : undefined}
            className={cx("grid size-10 place-items-center rounded-2xl transition-all duration-300 active:scale-90 min-[380px]:size-11",
              active ? "-translate-y-2 bg-linear-to-br from-brand-sky to-brand text-white shadow-[0_12px_22px_-8px_#0061ff]" : "text-mut hover:bg-raise hover:text-accent")}>
            <Icon d={icon(href)} />
          </Link>
        );
      })}
      <button onClick={onMore} aria-label="All pages" className="grid size-10 place-items-center rounded-2xl text-mut transition hover:bg-raise hover:text-accent active:scale-90 min-[380px]:size-11"><Icon d={ICONS.menu} /></button>
    </nav>
  );
}
