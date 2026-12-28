"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = z.string().trim().min(3, "At least 3 characters").max(100).safeParse(form.get("name"));
  if (!name.success) return { errors: { name: name.error.issues.map((i) => i.message) } };
  await backend().updateProfile(user.id, { name: name.data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function toggleTheme() {
  const jar = await cookies();
  jar.set("theme", jar.get("theme")?.value === "dark" ? "light" : "dark", {
    path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 31_536_000,
  });
}

export async function toggleLang() {
  const jar = await cookies();
  jar.set("lang", jar.get("lang")?.value === "bn" ? "en" : "bn", {
    path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 31_536_000,
  });
}
