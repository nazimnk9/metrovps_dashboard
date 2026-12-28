import "server-only";
import { backend } from "./backend";
import { requireUser } from "./dal";

/** The signed-in user and their account. Every console page starts here. */
export async function loadAccount() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}
