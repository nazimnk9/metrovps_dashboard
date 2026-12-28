"use server";
import { z } from "zod";
import { RECORD_TYPES } from "@/lib/catalog";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const domain = z.string().trim().toLowerCase().max(253).regex(/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/, "Enter a domain, such as example.com");

export async function addZone(_: FormState, form: FormData) {
  return run(z.object({ domain }), form, (u, d) => backend().addZone(u.id, d.domain));
}
export async function removeZone(_: FormState, form: FormData) {
  return run(z.object({ domain }), form, (u, d) => backend().removeZone(u.id, d.domain));
}
export async function addRecord(_: FormState, form: FormData) {
  const schema = z.object({
    domain,
    type: z.enum(RECORD_TYPES),
    name: z.string().trim().max(253).regex(/^(@|\*|[a-zA-Z0-9_*.-]+)$/, "Use @ or a host name"),
    value: z.string().trim().min(1, "Enter a value").max(512),
    ttl: z.coerce.number().int().min(60, "Minimum 60").max(86400, "Maximum 86400"),
    priority: z.coerce.number().int().min(0).max(65535).optional(),
  }).superRefine((v, ctx) => {
    const bad = (v.type === "A" && !z.ipv4().safeParse(v.value).success) || (v.type === "AAAA" && !z.ipv6().safeParse(v.value).success);
    if (bad) ctx.addIssue({ code: "custom", path: ["value"], message: `Enter a valid ${v.type === "A" ? "IPv4" : "IPv6"} address` });
  });
  return run(schema, form, (u, { domain: d, ...record }) => backend().addRecord(u.id, d, record));
}
export async function removeRecord(_: FormState, form: FormData) {
  return run(z.object({ domain, id: z.string().max(40) }), form, (u, d) => backend().removeRecord(u.id, d.domain, d.id));
}
