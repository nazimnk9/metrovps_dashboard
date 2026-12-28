"use server";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

export async function rotateKey(_: FormState, form: FormData) {
  return run(z.object({}), form, (u) => backend().rotateApiKey(u.id));
}
export async function setApiActive(_: FormState, form: FormData) {
  return run(z.object({ active: z.enum(["true", "false"]) }), form, (u, d) => backend().setApiActive(u.id, d.active === "true"));
}
const ip = z.string().trim().pipe(z.union([z.ipv4(), z.ipv6()], { error: "Enter a valid IPv4 or IPv6 address" }));
export async function addIp(_: FormState, form: FormData) {
  return run(z.object({ ip }), form, (u, d) => backend().addApiIp(u.id, d.ip));
}
export async function removeIp(_: FormState, form: FormData) {
  return run(z.object({ ip }), form, (u, d) => backend().removeApiIp(u.id, d.ip));
}
