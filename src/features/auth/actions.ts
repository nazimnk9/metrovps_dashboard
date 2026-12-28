"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { backend } from "@/server/backend";
import { env } from "@/server/env";
import { allow } from "@/server/rate-limit";
import { createSession, destroySession } from "@/server/session";
import { verifyTotp } from "@/server/totp";
import { emailSchema, loginSchema, registerSchema, resetSchema } from "./schema";

const WINDOW = 15 * 60_000;
const slow = { message: "Too many attempts. Try again in a few minutes." };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  const { email, password, remember, code } = parsed.data;

  if (!allow(`login:${email.toLowerCase()}`, 5, WINDOW) || !allow("login:all", 100, WINDOW)) return slow;
  const user = await backend().verifyCredentials(email, password);
  if (!user) return { message: "Email or password is incorrect." };

  const { twoFactor } = await backend().getAccount(user.id);
  if (twoFactor.enabled) {
    if (!code) return form.has("code") ? { needCode: true, errors: { code: ["Enter the 6-digit code from your app."] } } : { needCode: true };
    if (!verifyTotp(twoFactor.secret, code)) return { needCode: true, errors: { code: ["That code is not correct."] } };
  }

  await createSession(user.id, remember === "on");
  redirect("/overview");
}

/** One-click demo sign-in. Only works while the mock backend is enabled. */
export async function demoLogin(_: FormState, _form: FormData): Promise<FormState> {
  if (env().ALLOW_DEMO !== "true" || !backend().signInDemo) return { message: "Demo sign-in is not available." };
  if (!allow("demo-login", 20, WINDOW)) return slow;
  const user = await backend().signInDemo!();
  if (!user) return { message: "The demo account is not configured. Set DEMO_EMAIL and DEMO_PASSWORD." };
  await createSession(user.id, false);
  redirect("/overview");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  const { name, mobile, email, password } = parsed.data;

  if (!allow(`register:${email.toLowerCase()}`, 5, WINDOW) || !allow("register:all", 30, WINDOW)) return slow;
  const result = await backend().registerAccount({ name, email, mobile, password });
  if (!result.user) return { message: result.error ?? "The account could not be created." };

  await createSession(result.user.id, false);
  redirect("/overview");
}

// Reset codes belong to the real backend's mail flow. The demo shows the code on screen instead of emailing it.
export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  const { email } = parsed.data;
  if (!allow(`reset:${email.toLowerCase()}`, 5, WINDOW)) return slow;

  const result = await backend().requestPasswordReset(email);
  if (result.error) return { errors: { email: [result.error] } };
  return { resetEmail: email, resetCode: result.code };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  const { email, code, password } = parsed.data;
  if (!allow(`reset-confirm:${email.toLowerCase()}`, 8, WINDOW)) return slow;

  const result = await backend().resetPassword(email, code, password);
  if (!result.ok) return result;
  redirect("/login?reset=1");
}
