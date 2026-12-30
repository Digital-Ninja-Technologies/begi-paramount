import type {
  ReassignReferralInput,
  RecordPaymentInput,
  ReferralCommissionInput,
  ReferralStatusUpdateInput,
  ResolveFlagInput,
  ReversePaymentInput,
} from "@begi-paramount/contracts";
import type { CompanyId, Referral } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export interface ReferralsParams {
  companyId?: CompanyId;
  view?: string;
  q?: string;
}

export async function fetchReferrals(
  params?: ReferralsParams,
): Promise<Referral[]> {
  const qs = new URLSearchParams();
  if (params?.companyId) qs.set("companyId", params.companyId);
  if (params?.view) qs.set("view", params.view);
  if (params?.q) qs.set("q", params.q);
  const query = qs.toString();
  const res = await apiClient<ApiResponse<Referral[]>>(
    `/referrals${query ? `?${query}` : ""}`,
  );
  return res.data;
}

export async function fetchReferral(id: string): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(`/referrals/${id}`);
  return res.data;
}

export async function updateReferralStatus(
  id: string,
  input: ReferralStatusUpdateInput,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(
    `/referrals/${id}/status`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function resolveReferralFlag(
  id: string,
  input: ResolveFlagInput,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(`/referrals/${id}/flag`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function moveReferral(
  id: string,
  input: ReassignReferralInput,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(`/referrals/${id}/move`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function setReferralCommission(
  id: string,
  input: ReferralCommissionInput | null,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(
    `/referrals/${id}/commission`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function recordReferralPayment(
  id: string,
  input: RecordPaymentInput,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(
    `/referrals/${id}/payments`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function reverseReferralPayment(
  id: string,
  input: ReversePaymentInput,
): Promise<Referral> {
  const res = await apiClient<ApiResponse<Referral>>(
    `/referrals/${id}/payments/reverse`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.data;
}
