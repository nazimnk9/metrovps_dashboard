import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { toggleTheme } from "@/features/settings/actions";

export const iconButton = "grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-panel text-mut transition-colors duration-150 hover:border-line-strong hover:text-fg active:bg-raise";

export function ThemeButton({ className }: { className?: string }) {
  return (
    <form action={toggleTheme} className={className}>
      <button className={cx(iconButton, "group")} aria-label="Toggle light or dark theme" title="Toggle theme">
        <Icon d={ICONS.moon} className="size-[18px] group-hover:text-fg dark:hidden" />
        <Icon d={ICONS.sun} className="hidden size-[18px] group-hover:text-fg dark:block" />
      </button>
    </form>
  );
}
