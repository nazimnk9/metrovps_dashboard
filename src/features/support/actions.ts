"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEPARTMENTS, PRIORITIES } from "@/lib/catalog";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";
import { allow } from "@/server/rate-limit";

const slow = { message: "Please wait a minute before sending more." };
const body = z.string().trim().min(10, "At least 10 characters").max(4000);
const attachment = z.file().max(8 * 1024 * 1024, "Images must be 8 MB or smaller")
  .refine((f) => f.size === 0 || /\.(jpe?g|png|gif)$/i.test(f.name), "Only jpg, png or gif images").optional();

export async function createTicket(_: FormState, form: FormData): Promise<FormState> {
  let ticketId: string | undefined;
  const schema = z.object({
    department: z.enum(DEPARTMENTS, { error: "Select a department" }),
    priority: z.enum(PRIORITIES),
    service: z.string().max(100),
    subject: z.string().trim().min(5, "At least 5 characters").max(120),
    body,
    attachment,
  });
  const state = await run(schema, form, async (user, { attachment: _file, ...ticket }) => {
    if (!allow(`ticket:${user.id}`, 5, 60_000)) return slow;
    const result = await backend().createTicket(user.id, ticket);
    ticketId = result.ticketId;
    return result;
  });
  if (ticketId) redirect(`/support/${ticketId}`);
  return state;
}
export async function replyTicket(_: FormState, form: FormData) {
  return run(z.object({ id: z.string().max(40), body }), form, async (u, d) => (allow(`ticket:${u.id}`, 10, 60_000) ? backend().replyTicket(u.id, d.id, d.body) : slow));
}
export async function closeTicket(_: FormState, form: FormData) {
  return run(z.object({ id: z.string().max(40) }), form, (u, d) => backend().closeTicket(u.id, d.id));
}
