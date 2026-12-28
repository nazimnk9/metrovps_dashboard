import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { toggleTheme } from "@/features/settings/actions";

export const iconButton = "grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-panel/80 text-mut shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent active:scale-95";

export function ThemeButton({ className }: { className?: string }) {
  return (
    <form action={toggleTheme} className={className}>
      <button className={cx(iconButton, "group")} aria-label="Toggle light or dark theme" title="Toggle theme">
        <Icon d={ICONS.moon} className="size-5 transition-transform duration-500 group-hover:-rotate-45 dark:hidden" />
        <Icon d={ICONS.sun} className="hidden size-5 transition-transform duration-500 group-hover:rotate-90 dark:block" />
      </button>
    </form>
  );
}
