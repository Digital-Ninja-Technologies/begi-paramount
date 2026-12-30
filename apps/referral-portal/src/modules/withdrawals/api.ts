import type {
  MarkPaidInput,
  ReviewWithdrawalInput,
} from "@begi-paramount/contracts";
import type { Withdrawal, WithdrawalStatus } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export async function fetchWithdrawals(
  status?: WithdrawalStatus,
): Promise<Withdrawal[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await apiClient<ApiResponse<Withdrawal[]>>(
    `/withdrawals${query}`,
  );
  return res.data;
}

export async function reviewWithdrawalRequest(
  id: string,
  input: ReviewWithdrawalInput,
): Promise<Withdrawal> {
  const res = await apiClient<ApiResponse<Withdrawal>>(
    `/withdrawals/${id}/review`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function markWithdrawalPaid(
  id: string,
  input: MarkPaidInput,
): Promise<Withdrawal> {
  const res = await apiClient<ApiResponse<Withdrawal>>(
    `/withdrawals/${id}/pay`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.data;
}
