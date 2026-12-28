import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { backend } from "./backend";
import { readSession } from "./session";

/** Authorisation gate. Call it in every protected page and every server action. */
export const requireUser = cache(async () => {
  const userId = await readSession();
  const user = userId ? await backend().getUser(userId) : null;
  if (!user) redirect("/login");
  return user;
});
