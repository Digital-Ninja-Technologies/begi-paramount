import { queryOptions } from "@tanstack/react-query";
import { fetchAuditLog } from "./api";

export const activityKeys = {
  all: ["activity"] as const,
  list: (q?: string) => [...activityKeys.all, "list", q] as const,
};

export const activityQueryOptions = (q?: string) =>
  queryOptions({
    queryKey: activityKeys.list(q),
    queryFn: () => fetchAuditLog(q),
  });
