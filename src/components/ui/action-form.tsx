"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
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

function Control({ field }: { field: FieldSpec }) {
  const { name, type = "text", value, options = [] } = field;
  const [typed, setTyped] = useState(value ?? "");
  const [show, setShow] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  if (type === "select") return <Select name={name} defaultValue={value} options={options} labelledBy={`label-${name}`} />;
  if (type === "textarea") return <textarea name={name} rows={field.rows ?? 5} defaultValue={value} placeholder={field.placeholder} className="field" />;
  if (type === "radio") {
    return (
      <span className="flex flex-wrap gap-2">
        {options.map(option).map((o, i) => (
          <label key={o.value} className="group flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-2xl border-2 border-line bg-panel px-4 py-2 text-sm font-bold transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 has-checked:border-accent has-checked:bg-accent/10 has-checked:text-accent has-focus-visible:ring-4 has-focus-visible:ring-accent/25">
            <input type="radio" name={name} value={o.value} defaultChecked={value ? o.value === value : i === 0} className="sr-only" />
            <span aria-hidden className="size-4 shrink-0 rounded-full border-2 border-line bg-panel transition-all group-has-checked:border-[5px] group-has-checked:border-accent" />{o.label}
            {o.amount !== undefined && <Taka value={o.amount} className="ml-auto text-base" />}
          </label>
        ))}
      </span>
    );
  }
  if (type === "file") return <FileDrop name={name} accept={field.accept} />;
  return (
    <>
      <span className="relative block">
        {type === "code" ? (
          <input name={name} inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="••••••" className="field h-16! text-center text-3xl font-extrabold tracking-[.6em] tabular-nums" />
        ) : (
          <Input ref={input} name={name} taka={name === "amount"} type={type === "password" && show ? "text" : type} readOnly={field.readOnly} step={field.step}
            defaultValue={value} placeholder={field.placeholder} onChange={(e) => setTyped(e.target.value)} />
        )}
        {type === "password" && <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 grid h-8 -translate-y-1/2 place-items-center rounded-xl bg-accent/10 px-2.5 text-xs font-bold text-accent transition hover:bg-accent hover:text-accent-fg">{show ? "Hide" : "Show"}</button>}
      </span>
      {field.quick && (
        <span className="mt-2 flex flex-wrap gap-2">
          {field.quick.map((n) => (
            <button key={n} type="button" aria-pressed={typed === String(n)} onClick={() => { input.current!.value = String(n); setTyped(String(n)); }}
              className="rounded-full border-2 border-line bg-panel px-3 py-1 text-xs font-bold transition duration-200 hover:-translate-y-0.5 hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white">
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
              <span key={label} className={cx("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition", ok ? "border-ok/40 bg-ok/8 text-ok" : "border-line text-mut")}>
                <Icon d={ok ? ICONS.check : "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"} className="size-3" />{label}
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
export function ActionForm({ action, fields = [], hidden = {}, submit, variant, confirm, reset, className, small }: {
  action: Action; fields?: FieldSpec[]; hidden?: Record<string, string>; submit: string;
  variant?: "primary" | "ghost" | "danger"; confirm?: string; reset?: boolean; className?: string; small?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await action(previous, data);
    if (result.ok && result.message) toast(result.message);
    return result;
  }, {});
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
              <label key={f.name} className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-panel/60 p-3.5 text-sm font-bold sm:col-span-2">
                {f.label}
                <input type="checkbox" name={f.name} defaultChecked={f.checked} className="peer sr-only" />
                <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-line p-0.5 transition-colors after:block after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-accent/25" />
              </label>
            );
          }
          const Wrap = f.type === "radio" || f.type === "select" || f.type === "file" || f.quick || f.rules || f.type === "password" ? "div" : "label";
          return (
            <Wrap key={f.name} className={cx("block text-sm font-semibold", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
              {f.label && <span id={`label-${f.name}`} className="mb-1.5 block">{f.label}</span>}
              <span className="block font-normal"><Control field={f} /></span>
              {f.hint && <span className="mt-1.5 block text-xs font-normal text-mut">{f.hint}</span>}
              {error && <span role="alert" className="mt-1.5 flex animate-shake items-center gap-1.5 text-xs font-semibold text-bad"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" className="size-3.5" />{error}</span>}
            </Wrap>
          );
        })}
        <div className="space-y-3 sm:col-span-2">
          {!state.ok && <Notice state={state} />}
          {state.secret && <p className="animate-pop break-all rounded-xl border border-warn/40 bg-warn/10 p-3 font-mono text-xs">{state.secret}</p>}
          <button type="submit" disabled={pending} className={cx(button(variant), small && "h-8! rounded-xl! px-3! text-xs!")}>
            {pending && <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
            {submit}
          </button>
        </div>
      </form>
      {confirm && (
        <dialog ref={dialog} className="m-auto w-[min(26rem,90vw)] rounded-[1.6rem] border border-line bg-panel p-7 text-left text-fg shadow-lift backdrop:bg-ink/70 backdrop:backdrop-blur-sm open:animate-pop">
          <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-warn/12 text-warn"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5" /></span>
          <h2 className="text-xl font-bold">Please confirm</h2>
          <p className="mt-2 text-sm leading-relaxed text-mut">{confirm}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className={button("ghost")}>Cancel</button>
            <button type="button" data-confirm onClick={() => { dialog.current?.close(); send(); }} className={button(variant)}>{submit}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
