import { queryOptions } from "@tanstack/react-query";
import { fetchReports, type ReportsParams } from "./api";

export const reportKeys = {
  all: ["reports"] as const,
  list: (params: ReportsParams) => [...reportKeys.all, "list", params] as const,
};

export const reportsQueryOptions = (params: ReportsParams) =>
  queryOptions({
    queryKey: reportKeys.list(params),
    queryFn: () => fetchReports(params),
  });
