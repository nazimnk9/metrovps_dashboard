"use client";
import { T } from "@/components/i18n";
import { button } from "@/components/ui";
import { Icon } from "@/components/ui/icon";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={button()}>
      <Icon d="M6 9V4h12v5M6 18H4v-7h16v7h-2M8 14h8v6H8z" className="size-4" /> <T>Print / Save PDF</T>
    </button>
  );
}
