"use client";
import { T } from "@/components/i18n";
import Link from "next/link";
import { useActionState, useState } from "react";
import { cx } from "@/components/ui";
import { Field, Notice, Submit } from "@/components/ui/form";
import { Icon, ICONS } from "@/components/ui/icon";
import { demoLogin, login, register, requestReset, resetPassword } from "./actions";

function Reveal({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
      className="grid size-9 place-items-center rounded-xl text-mut transition hover:bg-raise hover:text-accent">
      <Icon d={show ? ICONS.eyeOff : ICONS.eye} className="size-4" />
    </button>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.18em] text-mut/70">
      <span aria-hidden className="h-px flex-1 bg-line" /><T>{label}</T><span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

const RULES: [string, (p: string) => boolean][] = [
  ["8+ characters", (p) => p.length >= 8],
  ["Upper case", (p) => /[A-Z]/.test(p)],
  ["Lower case", (p) => /[a-z]/.test(p)],
  ["Not only numbers", (p) => /\D/.test(p)],
];

const STRENGTH = [
  { label: "—", tone: "text-mut", bar: "bg-line" },
  { label: "Weak", tone: "text-bad", bar: "bg-bad" },
  { label: "Fair", tone: "text-warn", bar: "bg-warn" },
  { label: "Good", tone: "text-accent", bar: "bg-accent" },
  { label: "Strong", tone: "text-ok", bar: "bg-ok" },
] as const;

function StrengthMeter({ password }: { password: string }) {
  const score = RULES.filter(([, test]) => test(password)).length;
  const level = !password ? STRENGTH[0] : STRENGTH[score]!;
  return (
    <div className="rounded-2xl bg-raise/80 p-3.5">
      <div className="mb-2 flex items-center justify-between text-xs font-bold">
        <span className="text-mut"><T>Password strength</T></span>
        <span className={level.tone}><T>{level.label}</T></span>
      </div>
      <div className="mb-3 grid grid-cols-4 gap-1.5" aria-hidden>
        {RULES.map((rule, i) => (
          <span key={rule[0]} className={cx("h-1.5 rounded-full transition-colors duration-300", password && i < score ? level.bar : "bg-line")} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {RULES.map(([label, test]) => {
          const ok = test(password);
          return (
            <li key={label} className={cx("flex items-center gap-1.5 text-xs font-medium transition-colors", ok ? "text-ok" : "text-mut")}>
              <Icon d={ok ? ICONS.check : "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"} className="size-3.5" /><T>{label}</T>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function LoginForm({ demoAvailable }: { demoAvailable?: boolean }) {
  const [state, action] = useActionState(login, {});
  const [demoState, demoAction] = useActionState(demoLogin, {});
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  // Controlled so React's form reset after the first action does not clear them before the 2FA step.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const capsLock = (e: React.KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  return (
    <div className="space-y-6">
      <form action={action} className="stagger space-y-4" noValidate>
        <Field label="Email address" name="email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} errors={state.errors?.email} />
        <div>
          <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" errors={state.errors?.password}
            value={password} onChange={(e) => setPassword(e.target.value)} trailing={<Reveal show={show} onToggle={() => setShow(!show)} />} onKeyDown={capsLock} onKeyUp={capsLock} />
          {caps && <p className="mt-1.5 text-xs font-semibold text-warn"><T>Caps Lock is on.</T></p>}
        </div>
        {state.needCode && (
          <div className="animate-pop rounded-2xl border border-accent/25 bg-accent/5 p-4">
            <p className="mb-1.5 flex items-center gap-2 text-sm font-bold text-accent"><Icon d={ICONS.shieldCheck} className="size-4" /> <T>Two-factor verification</T></p>
            <p className="mb-3 text-xs leading-relaxed text-mut"><T>Open your authenticator app and enter the current 6-digit code for this account.</T></p>
            <Field label="Authenticator code" name="code" plain inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" autoFocus hint="6 digits" errors={state.errors?.code}
              className="text-center! text-2xl! font-extrabold! tracking-[.55em]! tabular-nums" />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-mut">
            <input type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-brand" /> <T>Remember me</T>
          </label>
          <Link href="/forgot-password" className="font-semibold text-accent transition hover:underline"><T>Forgot password?</T></Link>
        </div>
        <div key={state.message ?? "login"}><Notice state={state} /></div>
        <Submit className="h-12 w-full text-[15px]"><T>{state.needCode ? "Verify and sign in" : "Sign in"}</T></Submit>
      </form>

      {demoAvailable && (
        <div className="stagger space-y-4">
          <Divider label="or" />
          <form action={demoAction}>
            <Submit variant="ghost" className="h-12 w-full text-[15px]"><Icon d={ICONS.sparkles} className="size-4 text-accent" /> <T>Try the demo account</T></Submit>
          </form>
          <div key={demoState.message ?? "demo"}><Notice state={demoState} /></div>
          <p className="text-center text-xs text-mut"><T>One click into a workspace filled with sample servers, invoices and tickets.</T></p>
        </div>
      )}

      <p className="text-center text-sm text-mut">
        <T>New to MetroVPS?</T><T>{" "}</T><Link href="/register" className="font-bold text-accent transition hover:underline"><T>Create an account</T></Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, {});
  // Controlled so values survive React's form reset after a server action.
  const [v, setV] = useState({ name: "", mobile: "", email: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const bind = (key: keyof typeof v) => ({
    name: key, value: v[key], errors: state.errors?.[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [key]: e.target.value }),
  });
  const match = v.confirm.length > 0 && v.confirm === v.password;

  return (
    <div className="space-y-6">
      <form action={action} className="stagger space-y-4" noValidate>
        <Field label="Full name (as on legal document)" autoComplete="name" placeholder="e.g. Ayesha Rahman" {...bind("name")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="+8801XXXXXXXXX" {...bind("mobile")} />
          <Field label="Email address" type="email" autoComplete="email" placeholder="you@company.com" {...bind("email")} />
        </div>
        <div className="space-y-2">
          <Field label="Password" type={show ? "text" : "password"} autoComplete="new-password" placeholder="Create a strong password" {...bind("password")}
            trailing={<Reveal show={show} onToggle={() => setShow(!show)} />} />
          <StrengthMeter password={v.password} />
        </div>
        <Field label="Confirm password" type={show ? "text" : "password"} autoComplete="new-password" placeholder="Type it again" {...bind("confirm")}
          hint={match ? "Passwords match" : undefined} />
        <label className="flex items-start gap-2.5 rounded-2xl border border-line bg-raise/60 p-3 text-sm font-medium text-mut">
          <input type="checkbox" name="agree" className="mt-0.5 size-4 shrink-0 accent-brand" />
          <span>
            <T>I agree to the</T> <a className="font-semibold text-accent hover:underline" href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer"><T>Terms</T></a> <T>and</T><T>{" "}</T>
            <a className="font-semibold text-accent hover:underline" href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer"><T>Privacy Policy</T></a>.
            {state.errors?.agree && <span role="alert" className="mt-1 block text-xs font-semibold text-bad">{state.errors.agree[0]}</span>}
          </span>
        </label>
        <div key={state.message ?? "register"}><Notice state={state} /></div>
        <Submit className="h-12 w-full text-[15px]"><T>Create account</T></Submit>
      </form>
      <p className="text-center text-sm text-mut">
        <T>Already have an account?</T><T>{" "}</T><Link href="/login" className="font-bold text-accent transition hover:underline"><T>Sign in</T></Link>
      </p>
    </div>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(requestReset, {});
  const [reset, resetAction] = useActionState(resetPassword, {});
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");

  if (state.resetEmail) {
    return (
      <div className="space-y-5">
        <div className="animate-pop rounded-2xl border border-accent/25 bg-accent/5 p-4 text-sm">
          <p className="flex items-center gap-2 font-bold text-accent"><Icon d={ICONS.mail} className="size-4" /> <T>Check your inbox</T></p>
          <p className="mt-1.5 leading-relaxed text-mut"><T>We generated a 6-digit reset code for</T> <b className="break-all text-fg">{state.resetEmail}</b>.</p>
          {state.resetCode && (
            <p className="mt-3 rounded-xl border border-dashed border-accent/35 bg-panel px-3 py-2.5 text-xs leading-relaxed text-mut">
              <T>Demo mode — no email is sent. Your code is</T><T>{" "}</T>
              <b className="font-mono text-base tracking-[.3em] text-accent">{state.resetCode}</b>
            </p>
          )}
        </div>
        <form action={resetAction} className="stagger space-y-4" noValidate>
          <input type="hidden" name="email" value={state.resetEmail} />
          <Field label="Reset code" name="code" plain inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" defaultValue={state.resetCode ?? ""} hint="6 digits" errors={reset.errors?.code}
            className="text-center! text-2xl! font-extrabold! tracking-[.55em]! tabular-nums" />
          <Field label="New password" name="password" type={show ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" errors={reset.errors?.password}
            trailing={<Reveal show={show} onToggle={() => setShow(!show)} />} />
          <Field label="Confirm new password" name="confirm" type={show ? "text" : "password"} autoComplete="new-password" placeholder="Type it again" errors={reset.errors?.confirm} />
          <p className="text-xs leading-relaxed text-mut"><T>Use 8+ characters with an upper case letter, a lower case letter and at least one non-numeric character.</T></p>
          <div key={reset.message ?? "reset"}><Notice state={reset} /></div>
          <Submit className="h-12 w-full text-[15px]"><T>Update password</T></Submit>
          <p className="text-center text-sm"><Link href="/login" className="font-semibold text-accent transition hover:underline"><T>Back to sign in</T></Link></p>
        </form>
      </div>
    );
  }

  return (
    <form action={action} className="stagger space-y-4" noValidate>
      <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} errors={state.errors?.email} />
      <div key={state.message ?? "request"}><Notice state={state} /></div>
      <Submit className="h-12 w-full text-[15px]"><T>Send reset code</T></Submit>
      <p className="text-center text-sm"><Link href="/login" className="font-semibold text-accent transition hover:underline"><T>Back to sign in</T></Link></p>
    </form>
  );
}
