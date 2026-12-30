import type { SignInInput, SignUpInput } from "@begi-paramount/contracts";
import type { AdminUser, Referrer } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export type AuthSession =
  | { kind: "admin"; token: string; user: AdminUser }
  | { kind: "referrer"; token: string; user: Referrer };

export async function fetchSession(): Promise<AuthSession | null> {
  const res = await apiClient<ApiResponse<AuthSession | null>>("/auth/session");
  return res.data;
}

export async function signInRequest(input: SignInInput): Promise<AuthSession> {
  const res = await apiClient<ApiResponse<AuthSession>>("/auth/sign-in", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function signUpRequest(input: SignUpInput): Promise<Referrer> {
  const res = await apiClient<ApiResponse<Referrer>>("/auth/sign-up", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}
