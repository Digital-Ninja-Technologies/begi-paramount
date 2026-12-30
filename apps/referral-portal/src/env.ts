import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_API_BASE_URL: z.string().url().default("http://localhost:4000/api"),
    VITE_USE_MOCKS: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    VITE_BASE_PATH: z.string().default("/referral"),
    VITE_WEBSITE_URL: z.string().url().default("https://begiparamount.com"),
  },
  runtimeEnv: import.meta.env,
  emptyStringAsUndefined: true,
});

export function normalizeBasepath(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "/") return "/";
  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

export const APP_BASEPATH = normalizeBasepath(env.VITE_BASE_PATH);
