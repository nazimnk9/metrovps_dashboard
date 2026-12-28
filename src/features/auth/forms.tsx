"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Field, Notice, Submit } from "@/components/ui/form";
import { cx } from "@/components/ui";
import { forgotPassword, login, register } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="stagger space-y-4" noValidate>
      <Field label="Email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} errors={state.errors?.email} />
      <div>
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete="current-password" errors={state.errors?.password} />
        <div className="mt-2 flex justify-between text-xs text-mut">
          <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} password</button>
          <Link href="/forgot-password" className="hover:text-accent">Forgot password?</Link>
        </div>
      </div>
      {state.needCode && <Field label="6-digit code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} />}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="remember" className="size-4 accent-brand" /> Remember me
      </label>
      <Notice state={state} />
      <Submit className="w-full">Sign in</Submit>
      <p className="text-center text-sm text-mut">
        New here? <Link href="/register" className="font-semibold text-accent">Create an account</Link>
      </p>
    </form>
  );
}

const RULES: [string, (p: string) => boolean][] = [
  ["8+ characters", (p) => p.length >= 8],
  ["Upper case", (p) => /[A-Z]/.test(p)],
  ["Lower case", (p) => /[a-z]/.test(p)],
  ["Not only numbers", (p) => /\D/.test(p)],
];

export function RegisterForm() {
  const [state, action] = useActionState(register, {});
  // Controlled so values survive React's form reset after a server action.
  const [v, setV] = useState({ name: "", mobile: "", email: "", password: "", confirm: "" });
  const bind = (key: keyof typeof v) => ({
    name: key, value: v[key], errors: state.errors?.[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [key]: e.target.value }),
  });
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Full name (as on legal document)" autoComplete="name" {...bind("name")} />
      <Field label="Mobile number" type="tel" autoComplete="tel" {...bind("mobile")} />
      <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
      <Field label="Password" type="password" autoComplete="new-password" {...bind("password")} />
      <ul className="flex flex-wrap gap-2 text-xs">
        {RULES.map(([label, test]) => (
          <li key={label} className={cx("rounded-full border px-3 py-1 transition", test(v.password) ? "border-ok text-ok" : "border-line text-mut")}>
            {test(v.password) ? "✓" : "○"} {label}
          </li>
        ))}
      </ul>
      <Field label="Confirm password" type="password" autoComplete="new-password" {...bind("confirm")} />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="agree" className="mt-1 size-4 accent-brand" />
        <span>
          I agree to the <a className="text-accent" href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer">Terms</a> and{" "}
          <a className="text-accent" href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>.
          {state.errors?.agree && <span role="alert" className="block text-xs text-bad">{state.errors.agree[0]}</span>}
        </span>
      </label>
      <Notice state={state} />
      <Submit className="w-full">Create account</Submit>
      <p className="text-center text-sm text-mut">Have an account? <Link href="/login" className="font-semibold text-accent">Sign in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(forgotPassword, {});
  return (
    <form action={action} className="stagger space-y-4" noValidate>
      <Field label="Email" name="email" type="email" autoComplete="email" errors={state.errors?.email} />
      <Notice state={state} />
      <Submit className="w-full">Send reset link</Submit>
      <p className="text-center text-sm"><Link href="/login" className="text-accent">Back to sign in</Link></p>
    </form>
  );
}
