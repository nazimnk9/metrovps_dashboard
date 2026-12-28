"use server";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

export async function sendChat(_: FormState, f: FormData) {
  return run(z.object({ body: z.string().trim().min(1, "Write a message").max(500, "Up to 500 characters") }), f, (u, d) => backend().sendChat(u.id, d.body));
}
