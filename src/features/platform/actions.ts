"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { APPLICATIONS, LIMITS, PAYMENT_KINDS, PLANS, RECORD_TYPES, REGIONS, ROLES, SYSTEMS, WEBHOOK_EVENTS } from "@/lib/catalog";
import type { DnsRecord, FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const id = z.string().max(60);
const one = z.object({ id });
const flag = z.enum(["true", "false"]).transform((v) => v === "true");
const toggle = z.literal("on").optional().transform((v) => v === "on");
const name = z.string().trim().min(2, "At least 2 characters").max(40, "Keep it under 40 characters");
const host = z.string().trim().toLowerCase().max(253).regex(/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/, "Use a full hostname, such as app.example.com");
const size = z.coerce.number("Enter a size").int().min(10, "Minimum 10 GB").max(2000, "Maximum 2000 GB");
const images = new Set([...SYSTEMS.flatMap((s) => s.versions.map((v) => `${s.name} ${v}`)), ...APPLICATIONS]);
const api = () => backend();

export async function renameServer(_: FormState, f: FormData) {
  const tags = z.string().max(200).transform((v) => v.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 8));
  return run(z.object({ id, hostname: host, tags }), f, (u, d) => api().renameServer(u.id, d.id, d.hostname, d.tags));
}
export async function resizeServer(_: FormState, f: FormData) { return run(z.object({ id, planId: z.enum(PLANS.map((p) => p.id) as [string, ...string[]]) }), f, (u, d) => api().resizeServer(u.id, d.id, d.planId)); }
export async function rebuildServer(_: FormState, f: FormData) { return run(z.object({ id, os: z.string().refine((v) => images.has(v), "Pick an image") }), f, (u, d) => api().rebuildServer(u.id, d.id, d.os)); }
export async function resetRootPassword(_: FormState, f: FormData) { return run(one, f, (u, d) => api().resetRootPassword(u.id, d.id)); }
export async function setServerFlag(_: FormState, f: FormData) { return run(z.object({ id, flag: z.enum(["locked", "rescue"]), on: flag }), f, (u, d) => api().setServerFlag(u.id, d.id, d.flag, d.on)); }
export async function destroyServer(_: FormState, f: FormData) {
  const state = await run(z.object({ id, confirmName: z.string().trim().toLowerCase().max(253) }), f, (u, d) => api().destroyServer(u.id, d.id, d.confirmName));
  if (state.ok) redirect("/servers");
  return state;
}
export async function bulkPower(_: FormState, f: FormData) {
  const ids = z.string().max(2000).transform((v) => v.split(",").filter(Boolean));
  return run(z.object({ ids, action: z.enum(["start", "stop", "reboot"]) }), f, (u, d) => api().bulkPower(u.id, d.ids, d.action));
}

export async function createVolume(_: FormState, f: FormData) { return run(z.object({ name, sizeGb: size, region: z.enum(REGIONS) }), f, (u, d) => api().createVolume(u.id, d.name, d.sizeGb, d.region)); }
export async function attachVolume(_: FormState, f: FormData) { return run(z.object({ id, serviceId: id }), f, (u, d) => api().attachVolume(u.id, d.id, d.serviceId)); }
export async function growVolume(_: FormState, f: FormData) { return run(z.object({ id, sizeGb: size }), f, (u, d) => api().growVolume(u.id, d.id, d.sizeGb)); }
export async function deleteVolume(_: FormState, f: FormData) { return run(one, f, (u, d) => api().deleteVolume(u.id, d.id)); }

export async function createFirewall(_: FormState, f: FormData) { return run(z.object({ name }), f, (u, d) => api().createFirewall(u.id, d.name)); }
export async function deleteFirewall(_: FormState, f: FormData) { return run(one, f, (u, d) => api().deleteFirewall(u.id, d.id)); }
export async function addFirewallRule(_: FormState, f: FormData) {
  const schema = z.object({
    id, direction: z.enum(["in", "out"]), protocol: z.enum(["tcp", "udp", "icmp"]), action: z.enum(["allow", "deny"]),
    port: z.string().trim().max(60).regex(/^(any|\d{1,5}(-\d{1,5})?(,\d{1,5}(-\d{1,5})?)*)$/, "Use any, 22, 80,443 or 1000-2000")
      .refine((v) => v === "any" || v.split(/[,-]/).every((n) => Number(n) >= 1 && Number(n) <= 65535), "Ports run from 1 to 65535"),
    source: z.union([z.cidrv4(), z.cidrv6(), z.ipv4(), z.ipv6()], { error: "Enter an IP or CIDR, such as 0.0.0.0/0" }),
  });
  return run(schema, f, (u, { id: fw, ...rule }) => api().addFirewallRule(u.id, fw, rule));
}
export async function removeFirewallRule(_: FormState, f: FormData) { return run(z.object({ id, ruleId: id }), f, (u, d) => api().removeFirewallRule(u.id, d.id, d.ruleId)); }
export async function assignFirewall(_: FormState, f: FormData) { return run(z.object({ id, firewallId: id }), f, (u, d) => api().assignFirewall(u.id, d.id, d.firewallId)); }

export async function orderIp(_: FormState, f: FormData) { return run(z.object({ region: z.enum(REGIONS) }), f, (u, d) => api().orderIp(u.id, d.region)); }
export async function releaseIp(_: FormState, f: FormData) { return run(z.object({ address: z.ipv4() }), f, (u, d) => api().releaseIp(u.id, d.address)); }

export async function addAlertRule(_: FormState, f: FormData) {
  const schema = z.object({ serviceId: id, metric: z.enum(["cpu", "ram", "disk"]), threshold: z.coerce.number().int().min(1, "1 to 100").max(100, "1 to 100") });
  return run(schema, f, (u, d) => api().addAlertRule(u.id, d));
}
export async function removeAlertRule(_: FormState, f: FormData) { return run(one, f, (u, d) => api().removeAlertRule(u.id, d.id)); }
export async function markAlerts(_: FormState, f: FormData) { return run(z.object({ ids: z.string().max(8000) }), f, (u, d) => api().markAlerts(u.id, d.ids.split(/\r?\n/).filter(Boolean))); }

export async function setDomainAutoRenew(_: FormState, f: FormData) { return run(z.object({ name: host, on: flag }), f, (u, d) => api().setDomainAutoRenew(u.id, d.name, d.on)); }
export async function renewDomain(_: FormState, f: FormData) { return run(z.object({ name: host }), f, (u, d) => api().renewDomain(u.id, d.name)); }
export async function setNameservers(_: FormState, f: FormData) {
  return run(z.object({ name: host, ns1: host, ns2: host }), f, (u, d) => api().setNameservers(u.id, d.name, [d.ns1, d.ns2]));
}
export async function updateRecord(_: FormState, f: FormData) {
  const schema = z.object({ domain: host, id, value: z.string().trim().min(1, "Enter a value").max(512), ttl: z.coerce.number().int().min(60, "Minimum 60").max(86400, "Maximum 86400") });
  return run(schema, f, (u, d) => api().updateRecord(u.id, d.domain, d.id, { value: d.value, ttl: d.ttl }));
}
/** One record per line: TYPE NAME VALUE [TTL] */
export async function importRecords(_: FormState, f: FormData) {
  return run(z.object({ domain: host, lines: z.string().trim().min(1, "Paste at least one record").max(8000) }), f, async (u, d) => {
    const records: Omit<DnsRecord, "id">[] = [];
    for (const [index, line] of d.lines.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith(";")).entries()) {
      const match = /^(\S+)\s+(\S+)\s+(.+?)(?:\s+(\d{2,5}))?$/.exec(line.trim());
      const [, type = "", recordName = "", value = "", ttl = "3600"] = match ?? [];
      const bad = !match || !RECORD_TYPES.includes(type.toUpperCase()) || !/^(@|\*|[a-zA-Z0-9_*.-]+)$/.test(recordName) || value.length > 512
        || (type.toUpperCase() === "A" && !z.ipv4().safeParse(value).success) || (type.toUpperCase() === "AAAA" && !z.ipv6().safeParse(value).success)
        || Number(ttl) < 60 || Number(ttl) > 86400;
      if (bad) return { errors: { lines: [`Line ${index + 1} is not a valid record`] } };
      records.push({ type: type.toUpperCase(), name: recordName, value, ttl: Number(ttl) });
    }
    return api().importRecords(u.id, d.domain, records);
  });
}

export async function payAllInvoices(_: FormState, f: FormData) { return run(z.object({}), f, (u) => api().payAllInvoices(u.id)); }
export async function addPaymentMethod(_: FormState, f: FormData) {
  // Only a label and the last four digits are stored. Full card numbers belong to the payment gateway.
  const schema = z.object({ kind: z.enum(PAYMENT_KINDS), label: name, last4: z.string().regex(/^\d{4}$/, "Exactly 4 digits") });
  return run(schema, f, (u, d) => api().addPaymentMethod(u.id, d.kind, d.label, d.last4));
}
export async function setDefaultPayment(_: FormState, f: FormData) { return run(one, f, (u, d) => api().setDefaultPayment(u.id, d.id)); }
export async function removePaymentMethod(_: FormState, f: FormData) { return run(one, f, (u, d) => api().removePaymentMethod(u.id, d.id)); }
export async function setAutoTopUp(_: FormState, f: FormData) {
  const money = z.coerce.number("Enter an amount").min(LIMITS.minDeposit, `Minimum is ${LIMITS.minDeposit}`).max(LIMITS.maxDeposit, `Maximum is ${LIMITS.maxDeposit}`);
  return run(z.object({ enabled: toggle, threshold: money, amount: money }), f, (u, d) => api().setAutoTopUp(u.id, d.enabled, d.threshold, d.amount));
}
export async function setBudget(_: FormState, f: FormData) { return run(z.object({ budget: z.coerce.number("Enter an amount").min(0).max(1_000_000) }), f, (u, d) => api().setBudget(u.id, d.budget)); }

export async function inviteMember(_: FormState, f: FormData) { return run(z.object({ email: z.email("Enter a valid email").max(200), role: z.enum(ROLES) }), f, (u, d) => api().inviteMember(u.id, d.email.toLowerCase(), d.role)); }
export async function setMemberRole(_: FormState, f: FormData) { return run(z.object({ id, role: z.enum(ROLES) }), f, (u, d) => api().setMemberRole(u.id, d.id, d.role)); }
export async function removeMember(_: FormState, f: FormData) { return run(one, f, (u, d) => api().removeMember(u.id, d.id)); }

export async function createToken(_: FormState, f: FormData) { return run(z.object({ name, scope: z.enum(["Read only", "Read and write"]) }), f, (u, d) => api().createToken(u.id, d.name, d.scope)); }
export async function revokeToken(_: FormState, f: FormData) { return run(one, f, (u, d) => api().revokeToken(u.id, d.id)); }
export async function addWebhook(_: FormState, f: FormData) {
  const url = z.url({ protocol: /^https$/, hostname: z.regexes.domain, error: "Enter an https:// URL" }).max(300);
  return run(z.object({ url, event: z.enum(WEBHOOK_EVENTS) }), f, (u, d) => api().addWebhook(u.id, d.url, d.event));
}
export async function removeWebhook(_: FormState, f: FormData) { return run(one, f, (u, d) => api().removeWebhook(u.id, d.id)); }
export async function revokeSession(_: FormState, f: FormData) { return run(one, f, (u, d) => api().revokeSession(u.id, d.id)); }

export async function reopenTicket(_: FormState, f: FormData) { return run(one, f, (u, d) => api().reopenTicket(u.id, d.id)); }
export async function rateTicket(_: FormState, f: FormData) { return run(z.object({ id, rating: z.coerce.number().int().min(1).max(5) }), f, (u, d) => api().rateTicket(u.id, d.id, d.rating)); }
