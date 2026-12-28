"use server";
import { z } from "zod";
import { LIMITS } from "@/lib/catalog";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const wallet = z.enum(["personal", "b2b"]);
const amount = z.coerce.number("Enter an amount").positive("Enter an amount above zero").multipleOf(0.01, "Use at most two decimals");

export async function addFunds(_: FormState, form: FormData) {
  const schema = z.object({
    wallet,
    amount: amount.min(LIMITS.minDeposit, `Minimum is ${LIMITS.minDeposit} BDT`).max(LIMITS.maxDeposit, `Maximum is ${LIMITS.maxDeposit} BDT`),
  });
  return run(schema, form, (u, d) => backend().addFunds(u.id, d.wallet, d.amount));
}
export async function setAutoApply(_: FormState, form: FormData) {
  return run(z.object({ enabled: z.literal("on").optional() }), form, (u, d) => backend().setAutoApply(u.id, d.enabled === "on"));
}
export async function payInvoice(_: FormState, form: FormData) {
  return run(z.object({ id: z.string().max(40) }), form, (u, d) => backend().payInvoice(u.id, d.id));
}
export async function transferCredit(_: FormState, form: FormData) {
  return run(z.object({ from: wallet, amount }), form, (u, d) => backend().transfer(u.id, d.from, d.amount));
}
