"use client";
import { T, useT } from "@/components/i18n";
import type { Route } from "next";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import type { FormState } from "@/lib/types";
import { button, cx } from ".";
import { Notice } from "./form";
import { Icon, ICONS } from "./icon";
import { FileDrop, Input } from "./input";
import { Select } from "./select";
import { Taka } from "./taka";
import { toast } from "./toaster";

export interface FieldSpec {
  name: string; label?: string;
  type?: "text" | "email" | "number" | "password" | "select" | "textarea" | "radio" | "toggle" | "file" | "code";
  options?: (string | { value: string; label: string; amount?: number })[];
  value?: string; checked?: boolean; placeholder?: string; hint?: string; readOnly?: boolean;
  accept?: string; rows?: number; step?: string; wide?: boolean; rules?: boolean; quick?: number[];
}
type Action = (state: FormState, form: FormData) => Promise<FormState>;

const RULES: [string, RegExp][] = [["At least 8 characters", /.{8,}/], ["One upper case letter", /[A-Z]/], ["One lower case letter", /[a-z]/], ["Not entirely numeric", /\D/]];
const option = (o: string | { value: string; label: string; amount?: number }) => (typeof o === "string" ? { value: o, label: o } : o);

function Control({ field, labelledBy, invalid }: { field: FieldSpec; labelledBy?: string; invalid?: boolean }) {
  const { name, type = "text", value, options = [] } = field;
  const t = useT();
  const [typed, setTyped] = useState(value ?? "");
  const [show, setShow] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  // Fields rendered outside a wrapping <label> still need a name: use the visible label id, else the placeholder.
  const autoLabel = field.label ? undefined : (field.placeholder ?? name);
  if (type === "select") return <Select name={name} defaultValue={value} options={options} labelledBy={labelledBy} label={autoLabel} />;
  if (type === "textarea") return <textarea name={name} rows={field.rows ?? 5} defaultValue={value} placeholder={field.placeholder && t(field.placeholder)} aria-labelledby={labelledBy} aria-label={autoLabel} aria-invalid={invalid || undefined} className="field" />;
  if (type === "radio") {
    return (
      <span className="grid gap-2 sm:flex sm:flex-wrap">
        {options.map(option).map((o, i) => (
          <label key={o.value} className="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-transparent bg-raise px-4 py-2 text-sm font-semibold transition-colors hover:border-line-strong has-checked:border-accent has-checked:bg-accent/8 has-checked:text-accent has-focus-visible:ring-2 has-focus-visible:ring-accent sm:w-auto sm:flex-1">
            <input type="radio" name={name} value={o.value} defaultChecked={value ? o.value === value : i === 0} className="sr-only" />
            <span aria-hidden className="size-4 shrink-0 rounded-full border border-line bg-panel transition-colors group-has-checked:border-[5px] group-has-checked:border-accent" />
            <span className="min-w-0"><T>{o.label}</T></span>
            {o.amount !== undefined && <Taka value={o.amount} className="ml-auto text-base" />}
          </label>
        ))}
      </span>
    );
  }
  if (type === "file") return <FileDrop name={name} accept={field.accept} label={field.label ?? autoLabel} />;
  return (
    <>
      <span className="relative block">
        {type === "code" ? (
          <input name={name} inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="••••••" aria-label={autoLabel} aria-invalid={invalid || undefined} className="field h-14! text-center text-2xl font-semibold tracking-[.6em] tabular-nums" />
        ) : (
          <Input ref={input} name={name} taka={name === "amount"} type={type === "password" && show ? "text" : type} readOnly={field.readOnly} step={field.step}
            defaultValue={value} placeholder={field.placeholder} onChange={(e) => setTyped(e.target.value)} aria-labelledby={labelledBy} aria-label={autoLabel} aria-invalid={invalid || undefined} className={type === "password" ? "pr-16!" : undefined} />
        )}
        {type === "password" && <button type="button" onClick={() => setShow(!show)} className="absolute right-1.5 top-1/2 grid h-7 -translate-y-1/2 place-items-center rounded-md bg-raise px-2.5 text-xs font-medium text-mut transition-colors hover:text-fg"><T>{show ? "Hide" : "Show"}</T></button>}
      </span>
      {field.quick && (
        <span className="mt-2 flex flex-wrap gap-2">
          {field.quick.map((n) => (
            <button key={n} type="button" aria-pressed={typed === String(n)} onClick={() => { input.current!.value = String(n); setTyped(String(n)); }}
              className="rounded-md border border-line bg-panel px-3 py-1 text-xs font-medium transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-fg">
              <Taka value={n} />
            </button>
          ))}
        </span>
      )}
      {field.rules && (
        <span className="mt-2 flex flex-wrap gap-1.5">
          {RULES.map(([label, rule]) => {
            const ok = rule.test(typed);
            return (
              <span key={label} className={cx("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors", ok ? "border-ok/30 bg-ok/5 text-ok" : "border-line text-mut")}>
                <Icon d={ok ? ICONS.check : "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"} className="size-3" /><T>{label}</T>
              </span>
            );
          })}
        </span>
      )}
    </>
  );
}

/**
 * One form for every server action: field errors, pending state, toast and an optional
 * confirmation step. Typed values are kept when the server rejects them.
 */
export function ActionForm({ action, fields = [], hidden = {}, submit, variant, confirm, reset, cancel, className, small }: {
  action: Action; fields?: FieldSpec[]; hidden?: Record<string, string>; submit: string;
  variant?: "primary" | "ghost" | "danger"; confirm?: string; reset?: boolean; cancel?: { href: Route; label?: string }; className?: string; small?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await action(previous, data);
    if (result.ok && result.message) toast(result.message);
    return result;
  }, {});
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (state.ok && reset) form.current?.reset(); }, [state, reset]);

  const send = () => { const data = new FormData(form.current!); startTransition(() => dispatch(data)); };
  return (
    <>
      <form ref={form} noValidate className={cx(fields.length ? "grid gap-4 sm:grid-cols-2" : "inline-grid gap-2", className)}
        onSubmit={(e) => { e.preventDefault(); if (confirm) dialog.current?.showModal(); else send(); }}>
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {fields.map((f) => {
          const error = state.errors?.[f.name]?.[0];
          if (f.type === "toggle") {
            return (
              <label key={f.name} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-raise p-4 text-sm font-semibold sm:col-span-2">
                <T>{f.label}</T>
                <input type="checkbox" name={f.name} defaultChecked={f.checked} className="peer sr-only" />
                <span aria-hidden className="relative h-5 w-9 shrink-0 rounded-full bg-line p-0.5 transition-colors after:block after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent" />
              </label>
            );
          }
          const Wrap = f.type === "radio" || f.type === "select" || f.type === "file" || f.quick || f.rules || f.type === "password" ? "div" : "label";
          return (
            <Wrap key={f.name} className={cx("block text-sm font-medium", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
              {f.label && <span id={`${uid}${f.name}`} className="mb-1.5 block"><T>{f.label}</T></span>}
              <span className="block font-normal"><Control field={f} labelledBy={Wrap === "div" && f.label ? `${uid}${f.name}` : undefined} invalid={!!error} /></span>
              {f.hint && <span className="mt-1.5 block text-xs font-normal text-mut"><T>{f.hint}</T></span>}
              {error && <span role="alert" className="mt-1.5 flex animate-shake items-center gap-1.5 text-xs font-medium text-bad"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" className="size-3.5" /><T>{error}</T></span>}
            </Wrap>
          );
        })}
        <div className={cx("space-y-3", fields.length > 0 && "mt-1 sm:col-span-2")}>
          {!state.ok && <Notice state={state} />}
          {state.secret && <p className="animate-pop break-all rounded-lg border border-warn/40 bg-warn/10 p-3 font-mono text-xs">{state.secret}</p>}
          <div className={cx("flex gap-2", !small && "flex-col-reverse sm:flex-row sm:items-center sm:justify-end")}>
            {cancel && <Link href={cancel.href} className={cx(button("ghost"), "w-full sm:w-auto")}><T>{cancel.label ?? "Cancel"}</T></Link>}
            <button type="submit" disabled={pending} className={cx(button(variant), !small && "w-full sm:w-auto", small && "h-8! px-3! text-xs!")}>
              {pending && <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
              <T>{submit}</T>
            </button>
          </div>
        </div>
      </form>
      {confirm && (
        <dialog ref={dialog} className="m-auto w-[min(26rem,90vw)] rounded-3xl bg-panel p-7 text-left text-fg shadow-lift backdrop:bg-ink/60 backdrop:backdrop-blur-sm open:animate-pop">
          <span className="mb-4 grid size-10 place-items-center rounded-lg bg-warn/10 text-warn"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5" className="size-[18px]" /></span>
          <h2 className="text-lg font-semibold"><T>Please confirm</T></h2>
          <p className="mt-2 text-sm leading-relaxed text-mut"><T>{confirm}</T></p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className={button("ghost")}><T>Cancel</T></button>
            <button type="button" data-confirm onClick={() => { dialog.current?.close(); send(); }} className={button(variant)}><T>{submit}</T></button>
          </div>
        </dialog>
      )}
    </>
  );
}
