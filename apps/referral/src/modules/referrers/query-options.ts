import { queryOptions } from "@tanstack/react-query";
import { fetchReferrer, fetchReferrers, type ReferrersParams } from "./api";

export const referrerKeys = {
  all: ["referrers"] as const,
  list: (params?: ReferrersParams) =>
    [...referrerKeys.all, "list", params] as const,
  detail: (id: string) => [...referrerKeys.all, "detail", id] as const,
};

export const referrersQueryOptions = (params?: ReferrersParams) =>
  queryOptions({
    queryKey: referrerKeys.list(params),
    queryFn: () => fetchReferrers(params),
  });

export const referrerDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: referrerKeys.detail(id),
    queryFn: () => fetchReferrer(id),
  });
