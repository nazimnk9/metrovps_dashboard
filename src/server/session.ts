import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";
import { env } from "./env";
import { SESSION_COOKIE } from "@/lib/session-cookie";

const key = () => createHash("sha256").update(env().SESSION_SECRET).digest();
const HOUR = 3600;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export async function createSession(userId: string, remember: boolean) {
  const maxAge = remember ? 24 * HOUR * 14 : 8 * HOUR;
  const token = await new EncryptJWT({})
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(userId).setIssuedAt().setExpirationTime(`${maxAge}s`)
    .encrypt(key());

  (await cookies()).set(SESSION_COOKIE, token, { ...cookieOptions, ...(remember && { maxAge }) });
}

export async function readSession(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, key(), {
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
    });
    return payload.sub ?? null;
  } catch {
    return null; // tampered or expired
  }
}

export async function destroySession() {
  // Not cookies().delete(): browsers ignore a __Host- cookie header without Secure.
  (await cookies()).set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}
