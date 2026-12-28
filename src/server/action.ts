import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState, User } from "@/lib/types";
import { requireUser } from "./dal";
import { allow } from "./rate-limit";

/** Every mutation goes through here: sign-in check, rate limit, validation, refresh. */
export async function run<S extends z.ZodType>(
  schema: S,
  form: FormData,
  handler: (user: User, data: z.output<S>) => Promise<FormState>,
): Promise<FormState> {
  const user = await requireUser();
  if (!allow(`action:${user.id}`, 60, 60_000)) return { message: "Too many requests. Wait a minute." };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors as FormState["errors"] };
  const result = await handler(user, parsed.data);
  if (result.ok) revalidatePath("/", "layout");
  return result;
}
