"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PLANS, REGIONS, SYSTEMS, APPLICATIONS } from "@/lib/catalog";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const images = new Set([...SYSTEMS.flatMap((s) => s.versions.map((v) => `${s.name} ${v}`)), ...APPLICATIONS]);

const orderSchema = z.object({
  region: z.enum(REGIONS),
  planId: z.enum(PLANS.map((p) => p.id) as [string, ...string[]], { error: "Pick a plan" }),
  cycle: z.enum(["hourly", "monthly", "yearly"]),
  os: z.string().refine((v) => images.has(v), "Pick an operating system"),
  hostname: z.string().trim().toLowerCase().max(100).regex(/^(?=.{3,})[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/, "Use a full hostname, such as app.example.com"),
  coupon: z.string().trim().toUpperCase().max(30).optional(),
  sshKeyId: z.string().max(40).optional(),
});

export async function deploy(_: FormState, form: FormData): Promise<FormState> {
  let serviceId: string | undefined;
  const state = await run(orderSchema, form, async (user, order) => {
    const result = await backend().deploy(user.id, order);
    serviceId = result.serviceId;
    return result;
  });
  if (serviceId) redirect(`/servers/${serviceId}`);
  return state;
}

export async function power(_: FormState, form: FormData) {
  return run(z.object({ id: z.string().max(40), action: z.enum(["start", "stop", "reboot"]) }), form, (u, d) => backend().power(u.id, d.id, d.action));
}

const serviceId = z.object({ id: z.string().max(40) });

export async function createSnapshot(_: FormState, form: FormData) {
  const schema = serviceId.extend({ label: z.string().trim().min(2, "Give the snapshot a name").max(40, "Keep it under 40 characters") });
  return run(schema, form, (u, d) => backend().createSnapshot(u.id, d.id, d.label));
}

export async function restoreSnapshot(_: FormState, form: FormData) {
  return run(serviceId.extend({ snapshotId: z.string().max(40) }), form, (u, d) => backend().restoreSnapshot(u.id, d.id, d.snapshotId));
}

export async function deleteSnapshot(_: FormState, form: FormData) {
  return run(serviceId.extend({ snapshotId: z.string().max(40) }), form, (u, d) => backend().deleteSnapshot(u.id, d.id, d.snapshotId));
}

export async function setAutoBackup(_: FormState, form: FormData) {
  return run(serviceId.extend({ enabled: z.literal("on").optional() }), form, (u, d) => backend().setAutoBackup(u.id, d.id, d.enabled === "on"));
}

export async function setPtr(_: FormState, form: FormData) {
  const schema = z.object({
    address: z.union([z.ipv4(), z.ipv6()]),
    ptr: z.string().trim().toLowerCase().max(253).regex(/^([a-z0-9_]([a-z0-9_-]*[a-z0-9_])?\.)+[a-z]{2,}\.?$/, "Enter a hostname, such as mail.example.com"),
  });
  return run(schema, form, (u, d) => backend().setPtr(u.id, d.address, d.ptr));
}
