import "server-only";
import { z } from "zod";

const schema = z.object({
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  BACKEND: z.enum(["mock"]).default("mock"),
  DEMO_EMAIL: z.email().optional(),
  DEMO_PASSWORD: z.string().min(8).optional(),
  ALLOW_DEMO: z.enum(["true", "false"]).default("false"),
});

/** Validated on first use, so a missing secret fails loudly and never falls back to a default. */
let cached: z.infer<typeof schema> | undefined;
export const env = () => (cached ??= schema.parse(process.env));
