"use server";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";
import { allow } from "@/server/rate-limit";
import { newPassword } from "@/features/auth/schema";

const tooMany = { message: "Too many attempts. Try again in a few minutes." };
const name = z.string().trim().min(2, "At least 2 characters").max(60);
const id = z.object({ id: z.string().max(40) });

export async function setTwoFactor(_: FormState, form: FormData) {
  const schema = z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"), enabled: z.enum(["true", "false"]) });
  return run(schema, form, async (u, d) => (allow(`totp:${u.id}`, 8, 900_000) ? backend().setTwoFactor(u.id, d.enabled === "true", d.code) : tooMany));
}

export async function addSshKey(_: FormState, form: FormData) {
  const publicKey = z.string().trim().max(4000).regex(/^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521)) [A-Za-z0-9+/]+={0,3}( [^\r\n]*)?$/, "Paste a public key that starts with ssh-ed25519, ssh-rsa or ecdsa");
  return run(z.object({ name, publicKey }), form, (u, d) => backend().addSshKey(u.id, d.name, d.publicKey));
}
export async function removeSshKey(_: FormState, form: FormData) {
  return run(id, form, (u, d) => backend().removeSshKey(u.id, d.id));
}

export async function addPasskey(_: FormState, form: FormData) {
  return run(z.object({ name, password: z.string().min(1, "Enter your current password").max(200) }), form, async (u, d) => {
    if (!allow(`password:${u.id}`, 5, 900_000)) return tooMany;
    if (!(await backend().checkPassword(u.id, d.password))) return { message: "Password is incorrect." };
    return backend().addPasskey(u.id, d.name);
  });
}
export async function removePasskey(_: FormState, form: FormData) {
  return run(id, form, (u, d) => backend().removePasskey(u.id, d.id));
}

export async function changePassword(_: FormState, form: FormData) {
  const schema = z.object({ current: z.string().min(1, "Enter your old password").max(200), password: newPassword, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });
  return run(schema, form, async (u, d) => (allow(`password:${u.id}`, 5, 900_000) ? backend().changePassword(u.id, d.current, d.password) : tooMany));
}
