import { queryOptions } from "@tanstack/react-query";
import { fetchReferral, fetchReferrals, type ReferralsParams } from "./api";

export const referralKeys = {
  all: ["referrals"] as const,
  list: (params?: ReferralsParams) =>
    [...referralKeys.all, "list", params] as const,
  detail: (id: string) => [...referralKeys.all, "detail", id] as const,
};

export const referralsQueryOptions = (params?: ReferralsParams) =>
  queryOptions({
    queryKey: referralKeys.list(params),
    queryFn: () => fetchReferrals(params),
  });

export const referralDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: referralKeys.detail(id),
    queryFn: () => fetchReferral(id),
  });
