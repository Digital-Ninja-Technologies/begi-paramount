import type { AuditEntry } from "@workspace/engine";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export async function fetchAuditLog(q?: string): Promise<AuditEntry[]> {
  const query = q ? `?q=${encodeURIComponent(q)}` : "";
  const res = await apiClient<ApiResponse<AuditEntry[]>>(`/audit${query}`);
  return res.data;
}
