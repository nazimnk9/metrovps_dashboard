import { T } from "@/components/i18n";
import Link from "next/link";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { icon } from "./nav";

const ITEMS = [["/overview", "Dashboard"], ["/servers", "Servers"], ["/deploy", "Order"], ["/billing", "Invoices"]] as const;

/** Flat bottom navigation for phones. The last button opens the full menu. */
export function Dock({ current, onMore }: { current?: string; onMore: () => void }) {
  return (
    <nav aria-label="Quick navigation" className="glass fixed inset-x-3 bottom-3 z-20 grid grid-cols-5 overflow-hidden rounded-2xl md:hidden">
      {ITEMS.map(([href, label]) => {
        const active = current === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cx("flex h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
              active ? "text-accent" : "text-mut hover:text-fg")}>
            <Icon d={icon(href)} className="size-[18px]" />
            <T>{label}</T>
          </Link>
        );
      })}
      <button onClick={onMore} className="flex h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium text-mut transition-colors hover:text-fg">
        <Icon d={ICONS.menu} className="size-[18px]" />
        <T>Menu</T>
      </button>
    </nav>
  );
}
