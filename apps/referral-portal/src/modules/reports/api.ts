import type { CompanyId } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export interface ReportRow {
  id: string;
  name: string;
  sent: number;
  won: number;
  revenue: number;
  commission: number;
  paidOut: number;
  owed?: number;
}

export interface ReportsParams {
  by: "company" | "person" | "month";
  days?: number;
  companyId?: CompanyId;
}

export async function fetchReports(
  params: ReportsParams,
): Promise<ReportRow[]> {
  const qs = new URLSearchParams({ by: params.by });
  if (params.days) qs.set("days", String(params.days));
  if (params.companyId) qs.set("companyId", params.companyId);
  const res = await apiClient<ApiResponse<ReportRow[]>>(
    `/reports?${qs.toString()}`,
  );
  return res.data;
}
