"use client";
import { T } from "@/components/i18n";
import { useEffect, useState } from "react";
import { createPortal, useFormStatus } from "react-dom";
import type { FormState } from "@/lib/types";
import { button, cx } from ".";
import { Icon, ICONS } from "./icon";
import { Input } from "./input";

export const inputClass = "field";

export function Field({ label, name, errors, hint, trailing, className, ...props }: React.ComponentProps<"input"> & { label: string; name: string; errors?: string[]; hint?: string; trailing?: React.ReactNode; plain?: boolean }) {
  return (
    <label className="block text-sm font-medium">
      <span className="mb-1.5 flex items-center justify-between gap-2">
        <span><T>{label}</T></span>
        {hint && <span className="text-xs font-normal text-mut">{hint}</span>}
      </span>
      <span className="relative block font-normal">
        <Input name={name} aria-invalid={!!errors} {...props} className={cx(className, trailing ? "pr-12!" : undefined)} />
        {trailing && <span className="absolute right-1.5 top-1/2 z-10 -translate-y-1/2">{trailing}</span>}
      </span>
      {errors && (
        <span role="alert" className="mt-1.5 flex animate-shake items-center gap-1.5 text-xs font-medium text-bad">
          <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" className="size-3.5" />
          <T>{errors[0]}</T>
        </span>
      )}
    </label>
  );
}

export function Submit({ children, className, variant }: { children: React.ReactNode; className?: string; variant?: "primary" | "ghost" | "danger" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cx(button(variant), className)}>
      {pending && <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
      {children}
    </button>
  );
}

/** Errors stay next to the form. Success shows as a toast that leaves by itself. */
export function Notice({ state }: { state: FormState }) {
  const [gone, setGone] = useState<FormState | null>(null);
  useEffect(() => {
    if (!state.ok) return;
    const timer = setTimeout(() => setGone(state), 4000);
    return () => clearTimeout(timer);
  }, [state]);

  if (!state.message || gone === state) return null;
  if (!state.ok) {
    return (
      <p role="alert" className="flex animate-shake items-start gap-2.5 rounded-lg border border-bad/30 bg-bad/5 px-3.5 py-2.5 text-sm font-medium text-bad">
        <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" className="mt-0.5 size-4" />
        <span><T>{state.message}</T></span>
      </p>
    );
  }
  return createPortal(
    <div role="status" className="fixed inset-x-4 bottom-20 z-50 animate-toast overflow-hidden rounded-xl border border-line bg-panel shadow-lift sm:left-auto sm:w-80 md:bottom-4">
      <div className="flex items-center gap-3 p-3.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok/10 text-ok"><Icon d={ICONS.check} className="size-4" /></span>
        <p className="flex-1 text-sm font-medium text-fg"><T>{state.message}</T></p>
        <button type="button" onClick={() => setGone(state)} aria-label="Dismiss" className="text-mut hover:text-fg">✕</button>
      </div>
      <span className="block h-0.5 origin-left animate-timer bg-ok" />
    </div>,
    document.body,
  );
}
