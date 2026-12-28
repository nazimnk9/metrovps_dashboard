import "server-only";
import { env } from "../env";
import { mockBackend } from "./mock";
import type { Backend } from "./types";

export function backend(): Backend {
  const { ALLOW_DEMO } = env();
  if (process.env.NODE_ENV === "production" && ALLOW_DEMO !== "true") {
    throw new Error("The mock backend is disabled in production. Connect a real adapter.");
  }
  return mockBackend;
}
