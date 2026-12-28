"use client";
import { useEffect, useState } from "react";
import { createPortal, useFormStatus } from "react-dom";
import type { FormState } from "@/lib/types";
import { button, cx } from ".";
import { Input } from "./input";

export const inputClass = "field";

export function Field({ label, name, errors, ...props }: React.ComponentProps<"input"> & { label: string; name: string; errors?: string[] }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="mt-1.5 block font-normal"><Input name={name} aria-invalid={!!errors} {...props} /></span>
      {errors && <span role="alert" className="mt-1.5 block animate-rise text-xs font-medium text-bad">{errors[0]}</span>}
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
    return <p role="alert" className="animate-pop rounded-xl border border-bad/30 bg-bad/5 px-3.5 py-2.5 text-sm text-bad">{state.message}</p>;
  }
  return createPortal(
    <div role="status" className="fixed inset-x-4 bottom-24 md:bottom-4 z-50 animate-toast overflow-hidden rounded-xl border border-line bg-panel shadow-lift sm:left-auto sm:w-80">
      <div className="flex items-center gap-3 p-3.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok/15 text-ok">✓</span>
        <p className="flex-1 text-sm font-medium text-fg">{state.message}</p>
        <button type="button" onClick={() => setGone(state)} aria-label="Dismiss" className="text-mut hover:text-fg">✕</button>
      </div>
      <span className="block h-0.5 origin-left animate-timer bg-ok" />
    </div>,
    document.body,
  );
}
