import type { ContentInput, SettingsInput } from "@begi-paramount/contracts";
import type { Settings } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export async function fetchSettings(): Promise<Settings> {
  const res = await apiClient<ApiResponse<Settings>>("/settings");
  return res.data;
}

export async function updateSettings(input: SettingsInput): Promise<Settings> {
  const res = await apiClient<ApiResponse<Settings>>("/settings", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateContent(input: ContentInput): Promise<Settings> {
  const res = await apiClient<ApiResponse<Settings>>("/settings/content", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}
