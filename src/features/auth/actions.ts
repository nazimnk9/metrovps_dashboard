"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { backend } from "@/server/backend";
import { allow } from "@/server/rate-limit";
import { createSession, destroySession } from "@/server/session";
import { verifyTotp } from "@/server/totp";
import { emailSchema, loginSchema, registerSchema } from "./schema";

const WINDOW = 15 * 60_000;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  const { email, password, remember, code } = parsed.data;

  if (!allow(`login:${email.toLowerCase()}`, 5, WINDOW) || !allow("login:all", 100, WINDOW)) {
    return { message: "Too many attempts. Try again in a few minutes." };
  }
  const user = await backend().verifyCredentials(email, password);
  if (!user) return { message: "Email or password is incorrect." };

  const { twoFactor } = await backend().getAccount(user.id);
  if (twoFactor.enabled) {
    if (!code) return { needCode: true, message: "Enter the code from your authenticator app, then sign in again." };
    if (!verifyTotp(twoFactor.secret, code)) return { needCode: true, message: "That code is not correct." };
  }

  await createSession(user.id, remember === "on");
  redirect("/overview");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

// The two flows below validate input only. Account creation and mail belong to the real backend.
export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  return { ok: true, message: "Details are valid. Demo mode: no account was created." };
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
  return { ok: true, message: "Demo mode: no email is sent." };
}
