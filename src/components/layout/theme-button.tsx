import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { toggleLang, toggleTheme } from "@/features/settings/actions";

export const iconButton = "glass grid size-11 shrink-0 place-items-center rounded-lg text-accent transition-colors duration-150 hover:text-accent active:bg-raise";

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

/** Each label is written in the language it switches to. */
export function LangButton({ lang }: { lang: "en" | "bn" }) {
  return (
    <form action={toggleLang}>
      <button className={cx(iconButton, "text-xs font-bold")} lang={lang === "bn" ? "en" : "bn"} aria-label={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}>{lang === "bn" ? "EN" : "বাং"}</button>
    </form>
  );
}
