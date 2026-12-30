import type {
  Referrer,
  ReferrerStatus,
  ReferrerType,
} from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export interface ReferrersParams {
  status?: ReferrerStatus;
  type?: ReferrerType;
  q?: string;
}

export async function fetchReferrers(
  params?: ReferrersParams,
): Promise<Referrer[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.type) qs.set("type", params.type);
  if (params?.q) qs.set("q", params.q);
  const query = qs.toString();
  const res = await apiClient<ApiResponse<Referrer[]>>(
    `/referrers${query ? `?${query}` : ""}`,
  );
  return res.data;
}

export async function fetchReferrer(id: string): Promise<Referrer> {
  const res = await apiClient<ApiResponse<Referrer>>(`/referrers/${id}`);
  return res.data;
}

export async function updateReferrerStatus(
  id: string,
  status: ReferrerStatus,
): Promise<Referrer> {
  const res = await apiClient<ApiResponse<Referrer>>(
    `/referrers/${id}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
  return res.data;
}

export async function updateReferrerType(
  id: string,
  type: ReferrerType,
): Promise<Referrer> {
  const res = await apiClient<ApiResponse<Referrer>>(`/referrers/${id}/type`, {
    method: "PATCH",
    body: JSON.stringify({ type }),
  });
  return res.data;
}
