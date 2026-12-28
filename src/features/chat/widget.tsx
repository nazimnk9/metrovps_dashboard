"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { useT } from "@/components/i18n";
import type { Account } from "@/lib/types";
import { sendChat } from "./actions";

export function ChatWidget({ messages }: { messages: Account["chat"] }) {
  const [open, setOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const t = useT();
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: "nearest" }); }, [open, messages.length]);
  return (
    <div className="fixed bottom-20 right-3 z-30 flex flex-col items-end gap-3 md:bottom-5 md:right-5">
      {open && (
        <section aria-label={t("Live chat")} className="w-[min(22rem,calc(100vw-1.5rem))] animate-pop rounded-3xl bg-panel p-4 text-fg shadow-lift ring-1 ring-line">
          <h2 className="font-extrabold">{t("Live chat")}</h2>
          <p className="text-xs text-mut">{t("Demo: replies are automatic. No agent is connected.")}</p>
          <div className="my-3 max-h-[40dvh] space-y-2 overflow-y-auto">
            {!messages.length && <p className="rounded-2xl bg-raise px-3 py-2 text-sm">{t("Hello. How can we help?")}</p>}
            {messages.map((m) => (
              <p key={m.id} className={cx("w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm", m.from === "you" ? "ml-auto bg-accent text-accent-fg" : "bg-raise")}>{m.from === "you" ? m.body : t(m.body)}</p>
            ))}
            <div ref={end} />
          </div>
          <ActionForm action={sendChat} submit="Send" reset small fields={[{ name: "body", placeholder: "Write a message", wide: true }]} />
        </section>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t("Live chat")} title={t("Live chat")} className="grid size-14 place-items-center rounded-full bg-accent text-accent-fg shadow-lift hover:brightness-110">
        <Icon d={open ? ICONS.close : "M4 5h16v11H9l-5 4z"} className="size-6" />
      </button>
    </div>
  );
}
