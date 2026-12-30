import type { CommissionRuleInput } from "@begi-paramount/contracts";
import type { CommissionRule } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export async function fetchCommissionRules(): Promise<CommissionRule[]> {
  const res = await apiClient<ApiResponse<CommissionRule[]>>("/rules");
  return res.data;
}

export async function createCommissionRule(
  input: CommissionRuleInput,
): Promise<CommissionRule> {
  const res = await apiClient<ApiResponse<CommissionRule>>("/rules", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function endCommissionRule(id: string): Promise<CommissionRule> {
  const res = await apiClient<ApiResponse<CommissionRule>>(`/rules/${id}/end`, {
    method: "POST",
  });
  return res.data;
}
