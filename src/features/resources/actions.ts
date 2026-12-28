"use server";
import { z } from "zod";
import { NAV } from "@/components/layout/nav";
import { DNS_TEMPLATES, FIREWALL_PRESETS, type DnsTemplate, type FirewallPreset } from "@/lib/presets";
import { resourceKind, type ResourceField } from "@/lib/resources";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const id = z.string().max(60);
const one = z.object({ id });
const host = z.string().trim().toLowerCase().max(253).regex(/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/, "Enter a domain, such as example.com");

function rule(f: ResourceField) {
  switch (f.type) {
    case "select": return z.enum(f.options as [string, ...string[]], { error: "Pick an option" });
    case "server": return z.string().min(1, "Pick a server").max(60);
    case "number": return z.coerce.number("Enter a number").int().min(f.min ?? 0, `Minimum ${f.min}`).max(f.max ?? 1e9, `Maximum ${f.max}`).transform(String);
    case "domain": return host;
    case "url": return z.url({ protocol: /^https$/, hostname: z.regexes.domain, error: "Enter an https:// URL" }).max(300);
    case "cidr": return z.cidrv4("Enter a range, such as 10.0.0.0/24");
    case "contact": return z.string().trim().min(3, "At least 3 characters").max(200);
    case "textarea": return z.string().trim().min(2, "Write the script").max(4000, "Up to 4000 characters").transform((v) => v.replace(/\r\n/g, "\n"));
    case "time": return z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM");
    default: return z.string().trim().min(2, "At least 2 characters").max(60).regex(/^[\w.\- ]+$/, "Use letters, numbers, dots and hyphens");
  }
}
const shape = (fields: ResourceField[]) => z.object(Object.fromEntries(fields.map((f) => [f.name, rule(f)])));

export async function createResource(_: FormState, form: FormData): Promise<FormState> {
  const kind = String(form.get("kind"));
  const spec = resourceKind(kind);
  if (!spec) return { message: "Unknown product." };
  return run(shape(spec.fields), form, (u, data) => {
    const { name, ...props } = data as Record<string, string>;
    return backend().createResource(u.id, kind, name!, props);
  });
}

export async function updateResource(_: FormState, form: FormData): Promise<FormState> {
  const spec = resourceKind(String(form.get("kind")));
  if (!spec) return { message: "Unknown product." };
  // Only the editable fields are read; fixed ones cannot be changed after creation.
  return run(shape(spec.fields.filter((f) => !f.fixed)).extend({ id }), form, async (u, data) => {
    const { id: rid, ...props } = data as Record<string, string>;
    const current = (await backend().getAccount(u.id)).resources.find((r) => r.id === rid);
    if (!current || current.kind !== String(form.get("kind"))) return { message: "Not found." };
    return backend().updateResource(u.id, rid!, props);
  });
}

export async function toggleResource(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().toggleResource(u.id, d.id)); }
export async function resetResourceSecret(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().resetResourceSecret(u.id, d.id)); }
export async function deleteResource(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().deleteResource(u.id, d.id)); }
export async function cloneResource(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().cloneResource(u.id, d.id)); }
export async function bulkResources(_: FormState, f: FormData) {
  const ids = z.string().max(2000).transform((v) => v.split(",").filter(Boolean).slice(0, 100));
  return run(z.object({ ids, action: z.enum(["pause", "resume", "delete"]) }), f, (u, d) => backend().bulkResources(u.id, d.ids, d.action));
}
export async function setBillingCycle(_: FormState, f: FormData) { return run(z.object({ id, cycle: z.enum(["hourly", "monthly", "yearly"]) }), f, (u, d) => backend().setBillingCycle(u.id, d.id, d.cycle)); }
export async function runScript(_: FormState, f: FormData) { return run(z.object({ id, scriptId: z.string().min(1, "Pick a script").max(60) }), f, (u, d) => backend().runScript(u.id, d.id, d.scriptId)); }
export async function cloneServer(_: FormState, f: FormData) { return run(z.object({ id, hostname: host }), f, (u, d) => backend().cloneServer(u.id, d.id, d.hostname)); }
export async function togglePin(_: FormState, f: FormData) { return run(z.object({ href: z.enum(NAV.map((n) => n.href) as [string, ...string[]]) }), f, (u, d) => backend().togglePin(u.id, d.href)); }
export async function setServerNote(_: FormState, f: FormData) { return run(z.object({ id, note: z.string().trim().max(1000, "Up to 1000 characters") }), f, (u, d) => backend().setServerNote(u.id, d.id, d.note)); }
export async function mountImage(_: FormState, f: FormData) { return run(z.object({ id, imageId: id }), f, (u, d) => backend().mountImage(u.id, d.id, d.imageId)); }
export async function setCancellation(_: FormState, f: FormData) { return run(z.object({ id, cancel: z.enum(["true", "false"]) }), f, (u, d) => backend().setCancellation(u.id, d.id, d.cancel === "true")); }
export async function runResource(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().runResource(u.id, d.id)); }
export async function applyFirewallPreset(_: FormState, f: FormData) {
  return run(z.object({ id, preset: z.enum(Object.keys(FIREWALL_PRESETS) as [FirewallPreset, ...FirewallPreset[]]) }), f, (u, d) => backend().applyFirewallPreset(u.id, d.id, d.preset));
}
export async function cloneFirewall(_: FormState, f: FormData) { return run(one, f, (u, d) => backend().cloneFirewall(u.id, d.id)); }
export async function applyDnsTemplate(_: FormState, f: FormData) {
  return run(z.object({ domain: host, template: z.enum(Object.keys(DNS_TEMPLATES) as [DnsTemplate, ...DnsTemplate[]]) }), f, (u, d) => backend().applyDnsTemplate(u.id, d.domain, d.template));
}
export async function setDomainFlag(_: FormState, f: FormData) { return run(z.object({ name: host, flag: z.enum(["locked", "privacy"]), on: z.enum(["true", "false"]) }), f, (u, d) => backend().setDomainFlag(u.id, d.name, d.flag, d.on === "true")); }
export async function requestEppCode(_: FormState, f: FormData) { return run(z.object({ name: host }), f, (u, d) => backend().requestEppCode(u.id, d.name)); }
export async function redeemVoucher(_: FormState, f: FormData) { return run(z.object({ code: z.string().trim().toUpperCase().min(1, "Enter a code").max(30) }), f, (u, d) => backend().redeemVoucher(u.id, d.code)); }
